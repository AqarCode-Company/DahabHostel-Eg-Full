using DahabHostel.Application.Abstractions;
using DahabHostel.Application.Common;

namespace DahabHostel.Application.Requests;

/// <summary>
/// The admin inbox: page through one request table, search it, delete a row.
/// </summary>
public sealed class RequestInboxService(IRequestStore store)
{
    public Task<PagedResult<RequestRow>> PageAsync(RequestKind kind, string? search, int? page, int? pageSize, CancellationToken ct)
    {
        var (currentPage, size) = Paging.Normalize(page, pageSize);
        return store.PageAsync(kind, search, currentPage, size, ct);
    }

    public Task<bool> DeleteAsync(RequestKind kind, long id, CancellationToken ct) => store.DeleteAsync(kind, id, ct);

    public Task<int> CountAsync(RequestKind kind, CancellationToken ct) => store.CountAsync(kind, ct);

    /// <summary>
    /// Corrects a row reception typed in wrong. The payload is the whole row for
    /// that kind, so an empty field clears it.
    /// </summary>
    public async Task<Result> UpdateAsync(RequestKind kind, long id, RequestWriteDto input, CancellationToken ct)
    {
        var problem = RequestValidation.Validate(input.Name, input.Email, null, null);
        if (problem is not null)
        {
            return Result.Fail(problem);
        }

        var errors = new Dictionary<string, string[]>();

        if (input.Guests is < 0)
        {
            errors["guests"] = ["Guests cannot be negative."];
        }

        if (input.Persons is < 0)
        {
            errors["persons"] = ["People cannot be negative."];
        }

        if (input.CheckIn is { } checkIn && input.CheckOut is { } checkOut && checkOut < checkIn)
        {
            errors["checkOut"] = ["Check out must be on or after check in."];
        }

        if (kind == RequestKind.Contacts && string.IsNullOrWhiteSpace(input.Message))
        {
            errors["message"] = ["The message text is required."];
        }

        if (errors.Count > 0)
        {
            return Result.Fail(new AppError(AppErrorKind.Validation, "The request has errors.", errors));
        }

        return await store.UpdateAsync(kind, id, input, ct)
            ? Result.Ok()
            : Result.Fail(AppError.NotFound("Request not found."));
    }
}
