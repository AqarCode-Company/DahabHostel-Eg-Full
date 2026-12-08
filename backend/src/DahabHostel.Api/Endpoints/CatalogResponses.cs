using DahabHostel.Domain.Entities;

namespace DahabHostel.Api.Endpoints;

/// <summary>
/// Flat shapes for the fee catalogue. FeeGroup and FeeItem point at each other
/// (a group owns its items, each item navigates back to its group), so returning
/// the entities directly made System.Text.Json walk that cycle and fail the request.
/// </summary>
public sealed record FeeItemResponse(
    long Id,
    long GroupId,
    string SiteName,
    string Price,
    bool? IsAddon,
    int? SortOrder);

public sealed record FeeGroupResponse(
    long Id,
    string GroupName,
    string? Tagline,
    string? Note,
    int? SortOrder,
    IReadOnlyList<FeeItemResponse> Items)
{
    public static FeeGroupResponse From(FeeGroup group) => new(
        group.Id,
        group.GroupName,
        group.Tagline,
        group.Note,
        group.SortOrder,
        group.Items
            .OrderBy(item => item.SortOrder)
            .Select(item => new FeeItemResponse(item.Id, item.GroupId, item.SiteName, item.Price, item.IsAddon, item.SortOrder))
            .ToList());
}
