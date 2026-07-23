using System;
using System.ComponentModel.DataAnnotations;

namespace AayamApi.Models
{
    /// <summary>
    /// A single OTP challenge issued for a given email + purpose
    /// (Register / ResetPassword). We never store the OTP itself - only a
    /// salted SHA-256 hash of it - so a database leak can't be used to
    /// replay codes. Rows are short-lived (see Otp:ExpiryMinutes in
    /// appsettings.json) and are consumed (IsUsed = true) the moment they
    /// are successfully verified so they can't be reused.
    /// </summary>
    public class OtpVerification
    {
        public int Id { get; set; }

        [Required, MaxLength(256)]
        public string Email { get; set; } = string.Empty;

        [Required]
        public OtpPurpose Purpose { get; set; }

        [Required, MaxLength(128)]
        public string OtpHash { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime ExpiresAt { get; set; }

        public bool IsUsed { get; set; }

        // Marked true once VerifyOtpAsync succeeds. Register/ResetPassword
        // check for a row that is Verified + not yet consumed (IsUsed)
        // before letting the flow continue - this is what stops someone
        // from calling /register directly without ever having proven they
        // control the mailbox.
        public bool IsVerified { get; set; }

        public DateTime? VerifiedAt { get; set; }

        // Number of failed verification attempts against this specific
        // OTP row. Capped (see Otp:MaxAttempts) to stop brute-forcing a
        // 6-digit code.
        public int AttemptCount { get; set; }
    }
}
