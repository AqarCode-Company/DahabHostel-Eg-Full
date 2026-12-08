namespace DahabHostel.Application.Common;

public sealed record PagedResult<T>(IReadOnlyList<T> Items, int Total, int Page, int PageSize, int TotalPages);

public static class Paging
{
    public const int DefaultPageSize = 20;
    public const int MaxPageSize = 100;

    public static (int Page, int PageSize) Normalize(int? page, int? pageSize)
    {
        var currentPage = page is > 0 ? page.Value : 1;
        var size = pageSize is > 0 and <= MaxPageSize ? pageSize.Value : DefaultPageSize;
        return (currentPage, size);
    }
}
