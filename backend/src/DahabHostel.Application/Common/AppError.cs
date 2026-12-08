namespace DahabHostel.Application.Common;

public enum AppErrorKind
{
    Validation,
    NotFound,
    Conflict
}

/// <summary>
/// A failure the API can translate into a status code without knowing anything
/// about the use case that produced it.
/// </summary>
public sealed record AppError(AppErrorKind Kind, string Message, IReadOnlyDictionary<string, string[]>? ValidationErrors = null)
{
    public static AppError NotFound(string message) => new(AppErrorKind.NotFound, message);

    public static AppError Conflict(string message) => new(AppErrorKind.Conflict, message);

    public static AppError Invalid(string field, string message) =>
        new(AppErrorKind.Validation, message, new Dictionary<string, string[]> { [field] = [message] });
}
