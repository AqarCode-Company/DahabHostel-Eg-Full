namespace DahabHostel.Application.Profiles;

/// <summary>
/// The details the console may edit on an account. Role has its own route
/// because it carries the lockout rules.
/// </summary>
public sealed record ProfileWriteDto(string? FullName, string? Phone = null, string? AvatarUrl = null);
