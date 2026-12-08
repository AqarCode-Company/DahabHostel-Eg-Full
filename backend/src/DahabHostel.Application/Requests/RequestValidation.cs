using DahabHostel.Application.Common;

namespace DahabHostel.Application.Requests;

/// <summary>
/// The checks every public form shares: a honeypot nobody fills, a name, a
/// usable email address and a message that is not a novel.
/// </summary>
public static class RequestValidation
{
    public const int MaxMessageLength = 5000;

    public static AppError? Validate(string? name, string? email, string? body, string? honeypot)
    {
        if (!string.IsNullOrWhiteSpace(honeypot))
        {
            return AppError.Invalid("honeypot", "Rejected.");
        }

        var errors = new Dictionary<string, string[]>();

        if (string.IsNullOrWhiteSpace(name))
        {
            errors["name"] = ["Name is required."];
        }

        if (string.IsNullOrWhiteSpace(email) || !email.Contains('@', StringComparison.Ordinal))
        {
            errors["email"] = ["A valid email address is required."];
        }

        if (body is not null && body.Trim().Length > MaxMessageLength)
        {
            errors["message"] = ["Message is too long."];
        }

        return errors.Count > 0
            ? new AppError(AppErrorKind.Validation, "The form has errors.", errors)
            : null;
    }
}
