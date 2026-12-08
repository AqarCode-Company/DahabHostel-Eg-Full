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
}
