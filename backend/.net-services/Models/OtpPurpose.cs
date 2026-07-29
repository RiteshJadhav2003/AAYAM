namespace AayamApi.Models
{
    /// <summary>
    /// What an OTP is being used for. Kept as a string-backed enum so it's
    /// human-readable in the database (helps a lot when debugging support
    /// tickets like "user says OTP email never arrived").
    /// </summary>
    public enum OtpPurpose
    {
        Register = 0,
        ResetPassword = 1,
    }
}
