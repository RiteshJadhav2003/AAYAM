using System.Net;
using System.Net.Mail;

namespace AayamApi.Services;

public interface IEmailSenderService
{
    Task SendAsync(string toEmail, string subject, string htmlBody, CancellationToken ct = default);
}

/// <summary>
/// Plain SMTP sender using the built-in System.Net.Mail client - no extra
/// NuGet package required. Point it at any SMTP provider (Gmail SMTP,
/// SendGrid SMTP relay, Amazon SES SMTP, Mailtrap for local testing,
/// your own mail server, etc.) via the Smtp:* settings in
/// appsettings.json.
/// </summary>
public class SmtpEmailSenderService : IEmailSenderService
{
    private readonly IConfiguration _config;
    private readonly ILogger<SmtpEmailSenderService> _logger;

    public SmtpEmailSenderService(IConfiguration config, ILogger<SmtpEmailSenderService> logger)
    {
        _config = config;
        _logger = logger;
    }

    public async Task SendAsync(string toEmail, string subject, string htmlBody, CancellationToken ct = default)
    {
        var host = _config["Smtp:Host"];
        var portRaw = _config["Smtp:Port"];
        var username = _config["Smtp:Username"];
        var password = _config["Smtp:Password"];
        var fromEmail = _config["Smtp:FromEmail"] ?? username;
        var fromName = _config["Smtp:FromName"] ?? "AAYAM";
        var enableSsl = _config.GetValue<bool?>("Smtp:EnableSsl") ?? true;

        if (string.IsNullOrWhiteSpace(host) || string.IsNullOrWhiteSpace(fromEmail))
        {
            // No SMTP configured - don't block registration/OTP flows on a
            // feature that needs a real mail provider signup. Log the email
            // content to the console instead, so you can still read the OTP
            // code and test the flow end-to-end locally. Set Smtp:Host,
            // Smtp:Port, Smtp:Username, Smtp:Password, Smtp:FromEmail in
            // appsettings.json (see OTP_CAPTCHA_SETUP.md) to send real emails.
            _logger.LogWarning(
                "Smtp is not configured - printing email instead of sending it.\nTo: {ToEmail}\nSubject: {Subject}\nBody:\n{Body}",
                toEmail, subject, htmlBody);
            return;
        }

        if (!int.TryParse(portRaw, out var port))
            port = 587;

        using var message = new MailMessage
        {
            From = new MailAddress(fromEmail, fromName),
            Subject = subject,
            Body = htmlBody,
            IsBodyHtml = true,
        };
        message.To.Add(toEmail);

        using var client = new SmtpClient(host, port)
        {
            EnableSsl = enableSsl,
        };
        if (!string.IsNullOrWhiteSpace(username))
            client.Credentials = new NetworkCredential(username, password);

        try
        {
            await client.SendMailAsync(message, ct);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send email to {ToEmail}.", toEmail);
            throw;
        }
    }
}
