namespace DahabHostel.Application.Common;

public sealed class Result<T>
{
    private Result(T? value, AppError? error)
    {
        Value = value;
        Error = error;
    }

    public T? Value { get; }

    public AppError? Error { get; }

    public bool Succeeded => Error is null;

    public static Result<T> Ok(T value) => new(value, null);

    public static Result<T> Fail(AppError error) => new(default, error);
}

public sealed class Result
{
    private Result(AppError? error) => Error = error;

    public AppError? Error { get; }

    public bool Succeeded => Error is null;

    public static Result Ok() => new(null);

    public static Result Fail(AppError error) => new(error);
}
