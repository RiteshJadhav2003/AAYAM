using System.Security.Cryptography;
using System.Text;
using AayamApi.Data;
using AayamApi.Models;
using Microsoft.EntityFrameworkCore;

namespace AayamApi.Services;

public interface IOtpService
{
    /// <summary>Generates a fresh OTP for (email, purpose), stores its hash, and emails it.</summary>
    Task GenerateAndSendAsync(string email, OtpPurpose purpose, CancellationToken ct = default);

    /// <summary>
    /// Checks a submitted code without consuming it. Used by
    /// POST /api/auth/verify-otp so the frontend can confirm the code is
    /// correct before showing the "set new password" / "finish registering"
    /// step.
    /// </summary>
    Task<bool> CheckAsync(string email, string otp, OtpPurpose purpose, CancellationToken ct = default);

    /// <summary>
    /// Validates a submitted code AND consumes it (IsUsed = true) so it
    /// can't be replayed. This is the authoritative check called from
    /// AuthService.RegisterAsync / ResetPasswordAsync.
    /// </summary>
    Task<bool> ConsumeAsync(string email, string otp, OtpPurpose purpose, CancellationToken ct = default);
}

public class OtpService : IOtpService
{
    private readonly AppDbContext _db;
    private readonly IEmailSenderService _emailSender;
    private readonly IConfiguration _config;
    private readonly ILogger<OtpService> _logger;

    public OtpService(
        AppDbContext db,
        IEmailSenderService emailSender,
        IConfiguration config,
        ILogger<OtpService> logger)
    {
        _db = db;
        _emailSender = emailSender;
        _config = config;
        _logger = logger;
    }

    private int ExpiryMinutes => _config.GetValue<int?>("Otp:ExpiryMinutes") ?? 5;
    private int MaxAttempts => _config.GetValue<int?>("Otp:MaxAttempts") ?? 5;
    private int OtpLength => _config.GetValue<int?>("Otp:Length") ?? 6;

    public async Task GenerateAndSendAsync(string email, OtpPurpose purpose, CancellationToken ct = default)
    {
        var normalizedEmail = email.Trim().ToLowerInvariant();
        var otp = GenerateNumericOtp(OtpLength);

        // Invalidate any earlier, still-usable OTPs for this email+purpose
        // so only the most recently sent code works - avoids a confusing
        // "which of my last 3 emails is the right code" experience, and
        // shrinks the brute-force window.
        var previousActive = await _db.OtpVerifications
            .Where(o => o.Email == normalizedEmail && o.Purpose == purpose && !o.IsUsed)
            .ToListAsync(ct);
        foreach (var old in previousActive)
            old.IsUsed = true;

        var record = new OtpVerification
        {
            Email = normalizedEmail,
            Purpose = purpose,
            OtpHash = Hash(normalizedEmail, otp, purpose),
            CreatedAt = DateTime.UtcNow,
            ExpiresAt = DateTime.UtcNow.AddMinutes(ExpiryMinutes),
            IsUsed = false,
            IsVerified = false,
            AttemptCount = 0,
        };
        _db.OtpVerifications.Add(record);
        await _db.SaveChangesAsync(ct);

        _logger.LogInformation("Generated OTP for {Email} ({Purpose}): {Otp}", normalizedEmail, purpose, otp);

        var subject = purpose == OtpPurpose.Register
            ? "Verify your email - AAYAM"
            : "Reset your password - AAYAM";

        var intro = purpose == OtpPurpose.Register
            ? "Use the code below to verify your email address and finish creating your AAYAM account."
            : "Use the code below to reset your AAYAM account password.";

        var html = $@"
            <div style=""font-family:Arial,sans-serif;max-width:480px;margin:0 auto"">
                <h2 style=""color:#5b21b6"">AAYAM</h2>
                <p>{intro}</p>
                <p style=""font-size:32px;font-weight:bold;letter-spacing:8px;color:#111"">{otp}</p>
                <p>This code expires in {ExpiryMinutes} minutes. If you didn't request this, you can safely ignore this email.</p>
            </div>";

        try
        {
            await _emailSender.SendAsync(normalizedEmail, subject, html, ct);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send OTP email to {Email}.", normalizedEmail);
            throw new AuthException("Could not send the verification email. Please try again shortly.", 502);
        }
    }

    public Task<bool> CheckAsync(string email, string otp, OtpPurpose purpose, CancellationToken ct = default)
        => ValidateAsync(email, otp, purpose, consume: false, markVerified: true, ct);

    public Task<bool> ConsumeAsync(string email, string otp, OtpPurpose purpose, CancellationToken ct = default)
        => ValidateAsync(email, otp, purpose, consume: true, markVerified: true, ct);

    private async Task<bool> ValidateAsync(
        string email, string otp, OtpPurpose purpose, bool consume, bool markVerified, CancellationToken ct)
    {
        var normalizedEmail = email.Trim().ToLowerInvariant();
        var hash = Hash(normalizedEmail, otp, purpose);

        var record = await _db.OtpVerifications
            .Where(o => o.Email == normalizedEmail && o.Purpose == purpose && !o.IsUsed)
            .OrderByDescending(o => o.CreatedAt)
            .FirstOrDefaultAsync(ct);

        if (record is null)
            return false;

        if (record.ExpiresAt < DateTime.UtcNow)
            return false;

        if (record.AttemptCount >= MaxAttempts)
            return false;

        if (record.OtpHash != hash)
        {
            record.AttemptCount++;
            await _db.SaveChangesAsync(ct);
            return false;
        }

        if (markVerified)
        {
            record.IsVerified = true;
            record.VerifiedAt = DateTime.UtcNow;
        }
        if (consume)
            record.IsUsed = true;

        await _db.SaveChangesAsync(ct);
        return true;
    }

    private static string GenerateNumericOtp(int length)
    {
        Span<byte> bytes = stackalloc byte[length];
        RandomNumberGenerator.Fill(bytes);
        var sb = new StringBuilder(length);
        foreach (var b in bytes)
            sb.Append((b % 10).ToString());
        return sb.ToString();
    }

    // SHA-256 over email|purpose|otp so the raw code is never stored, and a
    // hash from one (email, purpose) pair can't be reused against another.
    private static string Hash(string email, string otp, OtpPurpose purpose)
    {
        var raw = $"{email}|{purpose}|{otp}";
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(raw));
        return Convert.ToHexString(bytes);
    }
}
