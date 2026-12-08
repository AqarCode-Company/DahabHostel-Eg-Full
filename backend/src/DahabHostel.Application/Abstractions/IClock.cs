namespace DahabHostel.Application.Abstractions;

/// <summary>
/// Wraps the clock so use cases stay deterministic in tests.
/// </summary>
public interface IClock
{
    DateTimeOffset UtcNow { get; }

    DateOnly Today { get; }
}
