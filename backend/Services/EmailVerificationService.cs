using System.Net.Http.Json;
using System.Text.Json.Serialization;

namespace AayamApi.Services;

public class EmailVerificationResult
{
    public bool IsDeliverable { get; set; }
    public string Reason { get; set; } = string.Empty;
}

public class EmailVerificationUnavailableException : Exception
{
    public EmailVerificationUnavailableException(string message, Exception? inner = null)
        : base(message, inner) { }
}

public interface IEmailVerificationService
{
    Task<EmailVerificationResult> VerifyAsync(string email, CancellationToken ct = default);
}

public class AbstractApiEmailVerificationService : IEmailVerificationService
{
    private readonly HttpClient _http;
    private readonly IConfiguration _config;
    private readonly IHostEnvironment _env;
    private readonly ILogger<AbstractApiEmailVerificationService> _logger;

    public AbstractApiEmailVerificationService(
        HttpClient http,
        IConfiguration config,
        IHostEnvironment env,
        ILogger<AbstractApiEmailVerificationService> logger)
    {
        _http = http;
        _config = config;
        _env = env;
        _logger = logger;
    }

    public async Task<EmailVerificationResult> VerifyAsync(string email, CancellationToken ct = default)
    {
        var apiKey = _config["EmailVerification:ApiKey"];
        if (string.IsNullOrWhiteSpace(apiKey) || apiKey.Equals("bypass", StringComparison.OrdinalIgnoreCase))
        {
            _logger.LogWarning("EmailVerification:ApiKey is empty or set to bypass. Falling back to basic email syntax check.");
            var isValidFormat = System.Net.Mail.MailAddress.TryCreate(email, out _);
            return new EmailVerificationResult
            {
                IsDeliverable = isValidFormat,
                Reason = isValidFormat ? "Deliverable (syntax verified)." : "The email address is not in a valid format."
            };
        }

        var baseUrl = _config["EmailVerification:BaseUrl"] ?? "https://emailvalidation.abstractapi.com/v1/";
        var requestUrl = $"{baseUrl}?api_key={Uri.EscapeDataString(apiKey)}&email={Uri.EscapeDataString(email)}";

        AbstractApiResponse? payload;
        try
        {
            var response = await _http.GetAsync(requestUrl, ct);
            if (!response.IsSuccessStatusCode)
            {
                _logger.LogWarning(
                    "Email verification provider returned {StatusCode} for a verification request.",
                    response.StatusCode);
                
                // Fallback to basic format check on provider failure so registration flow is not blocked
                var isValidFormat = System.Net.Mail.MailAddress.TryCreate(email, out _);
                return new EmailVerificationResult
                {
                    IsDeliverable = isValidFormat,
                    Reason = isValidFormat ? "Deliverable (fallback)." : "The email address is not in a valid format."
                };
            }

            payload = await response.Content.ReadFromJsonAsync<AbstractApiResponse>(cancellationToken: ct);
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or NotSupportedException)
        {
            _logger.LogWarning(ex, "Email verification provider call failed. Falling back to basic format check.");
            var isValidFormat = System.Net.Mail.MailAddress.TryCreate(email, out _);
            return new EmailVerificationResult
            {
                IsDeliverable = isValidFormat,
                Reason = isValidFormat ? "Deliverable (fallback)." : "The email address is not in a valid format."
            };
        }

        if (payload is null)
        {
            throw new EmailVerificationUnavailableException("Email verification provider returned an empty response.");
        }

        var formatValid = payload.EmailDeliverability?.IsFormatValid ?? false;
        var isDisposable = payload.EmailQuality?.IsDisposable ?? false;
        var isSmtpValid = payload.EmailDeliverability?.IsSmtpValid ?? false;
        var isMxValid = payload.EmailDeliverability?.IsMxValid ?? false;
        var status = (payload.EmailDeliverability?.Status ?? "unknown").ToUpperInvariant();

        if (!formatValid)
            return new EmailVerificationResult { IsDeliverable = false, Reason = "The email address is not in a valid format." };

        if (isDisposable)
            return new EmailVerificationResult { IsDeliverable = false, Reason = "Disposable/temporary email addresses are not allowed." };

        if (!isMxValid)
            return new EmailVerificationResult { IsDeliverable = false, Reason = "This domain cannot receive email (no valid mail server)." };

        if (status == "DELIVERABLE")
            return new EmailVerificationResult { IsDeliverable = true, Reason = "Deliverable." };

        if (status == "UNDELIVERABLE")
            return new EmailVerificationResult { IsDeliverable = false, Reason = "This mailbox does not exist." };

        return isSmtpValid
            ? new EmailVerificationResult { IsDeliverable = true, Reason = "Deliverability unconfirmed but mailbox accepts mail (SMTP check passed)." }
            : new EmailVerificationResult { IsDeliverable = false, Reason = "Could not confirm this mailbox exists." };
    }

    private class AbstractApiResponse
    {
        [JsonPropertyName("email_address")]
        public string? EmailAddress { get; set; }

        [JsonPropertyName("email_deliverability")]
        public DeliverabilityInfo? EmailDeliverability { get; set; }

        [JsonPropertyName("email_quality")]
        public QualityInfo? EmailQuality { get; set; }
    }

    private class DeliverabilityInfo
    {
        [JsonPropertyName("status")]
        public string? Status { get; set; }

        [JsonPropertyName("status_detail")]
        public string? StatusDetail { get; set; }

        [JsonPropertyName("is_format_valid")]
        public bool IsFormatValid { get; set; }

        [JsonPropertyName("is_smtp_valid")]
        public bool IsSmtpValid { get; set; }

        [JsonPropertyName("is_mx_valid")]
        public bool IsMxValid { get; set; }
    }

    private class QualityInfo
    {
        [JsonPropertyName("score")]
        public double Score { get; set; }

        [JsonPropertyName("is_disposable")]
        public bool IsDisposable { get; set; }

        [JsonPropertyName("is_free_email")]
        public bool IsFreeEmail { get; set; }

        [JsonPropertyName("is_role")]
        public bool IsRole { get; set; }
    }
}