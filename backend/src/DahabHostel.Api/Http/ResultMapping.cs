using DahabHostel.Application.Common;

namespace DahabHostel.Api.Http;

/// <summary>
/// Turns an application failure into an HTTP response. This is the only place
/// that knows how an AppError becomes a status code.
/// </summary>
public static class ResultMapping
{
    public static IResult ToProblem(this AppError error) => error.Kind switch
    {
        AppErrorKind.NotFound => Results.NotFound(new { error = error.Message }),
        AppErrorKind.Conflict => Results.Problem(error.Message, statusCode: StatusCodes.Status409Conflict),
        _ => Results.ValidationProblem(error.ValidationErrors ?? new Dictionary<string, string[]> { ["error"] = [error.Message] })
    };

    public static IResult ToNoContent(this Result result) => result.Succeeded ? Results.NoContent() : result.Error!.ToProblem();

    public static IResult ToOk<T>(this Result<T> result, Func<T, IResult> onSuccess) =>
        result.Succeeded ? onSuccess(result.Value!) : result.Error!.ToProblem();
}
