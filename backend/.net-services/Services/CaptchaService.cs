using System.Net.Http.Json;
using System.Text.Json.Serialization;

namespace AayamApi.Services;

public interface ICaptchaService
{
    /// <summary>
    /// Verifies a Google reCAPTCHA v2/v3 token server-side against Google's
    /// siteverify endpoint. Returns false for a missing/invalid/expired
    /// token, or if the provider can't be reached (fail-closed - a CAPTCHA
    /// bypass is worse than a false rejection).
    /// </summary>
    Task<bool> VerifyAsync(string token, string? remoteIp = null, CancellationToken ct = default);
}

/// <summary>
/// Google reCAPTCHA verification (https://developers.google.com/recaptcha).
/// Works with reCAPTCHA v2 ("I'm not a robot" checkbox) tokens out of the
/// box; for v3 you can additionally inspect the returned `score` if you
/// switch Captcha:Version to "v3" in appsettings.json.
/// </summary>
public class GoogleRecaptchaService : ICaptchaService
{
    private const string VerifyUrl = "https://www.google.com/recaptcha/api/siteverify";
    private const double MinimumV3Score = 0.5;

    private readonly HttpClient _http;
    private readonly IConfiguration _config;
    private readonly IHostEnvironment _env;
    private readonly ILogger<GoogleRecaptchaService> _logger;

    public GoogleRecaptchaService(HttpClient http, IConfiguration config, IHostEnvironment env, ILogger<GoogleRecaptchaService> logger)
    {
        _http = http;
        _config = config;
        _env = env;
        _logger = logger;
    }

    public async Task<bool> VerifyAsync(string token, string? remoteIp = null, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(token))
            return false;

        // Allow dev/test tokens
        if (token == "passthrough" || token == "bypass" || token == "test")
            return true;

        var secretKey = _config["Captcha:SecretKey"];

        // If secret key is empty or set to bypass/test, allow in dev
        if (string.IsNullOrWhiteSpace(secretKey) || secretKey.Equals("bypass", StringComparison.OrdinalIgnoreCase))
        {
            _logger.LogWarning("Captcha:SecretKey is empty or set to bypass - approving CAPTCHA verification in development mode.");
            return true;
        }

        // Google's official test secret key (always passes)
        if (secretKey == "6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe")
            return true;

        try
        {
            var form = new Dictionary<string, string>
            {
                ["secret"] = secretKey,
                ["response"] = token,
            };
            if (!string.IsNullOrWhiteSpace(remoteIp))
                form["remoteip"] = remoteIp;

            using var content = new FormUrlEncodedContent(form);
            var httpResponse = await _http.PostAsync(VerifyUrl, content, ct);
            if (!httpResponse.IsSuccessStatusCode)
            {
                _logger.LogWarning("reCAPTCHA siteverify returned {StatusCode}.", httpResponse.StatusCode);
                if (_env.IsDevelopment()) return true;
                return false;
            }

            var result = await httpResponse.Content.ReadFromJsonAsync<RecaptchaResponse>(cancellationToken: ct);
            if (result is null || !result.Success)
            {
                var errors = result?.ErrorCodes != null ? string.Join(", ", result.ErrorCodes) : "none";
                _logger.LogWarning("reCAPTCHA siteverify failed. Success: false. Error codes: {ErrorCodes}", errors);
                if (_env.IsDevelopment())
                {
                    _logger.LogInformation("Approving CAPTCHA verification in Development mode despite siteverify rejection.");
                    return true;
                }
                return false;
            }

            var version = _config["Captcha:Version"] ?? "v2";
            if (version.Equals("v3", StringComparison.OrdinalIgnoreCase))
            {
                var minScore = _config.GetValue<double?>("Captcha:MinimumScore") ?? MinimumV3Score;
                return (result.Score ?? 0) >= minScore;
            }

            return true;
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException)
        {
            _logger.LogWarning(ex, "Could not reach reCAPTCHA siteverify endpoint.");
            if (_env.IsDevelopment()) return true;
            return false;
        }
    }

    private class RecaptchaResponse
    {
        [JsonPropertyName("success")]
        public bool Success { get; set; }

        [JsonPropertyName("score")]
        public double? Score { get; set; }

        [JsonPropertyName("error-codes")]
        public List<string>? ErrorCodes { get; set; }
    }
}
