namespace DahabHostel.Application.Requests;

/// <summary>
/// The admin edit form for an inbox row. The four request tables share one
/// shape here; the store writes only the fields that table actually has.
/// </summary>
public sealed record RequestWriteDto(
    string? Name,
    string? Email,
    string? Room = null,
    DateOnly? CheckIn = null,
    DateOnly? CheckOut = null,
    int? Guests = null,
    string? Message = null,
    string? Period = null,
    string? Destinations = null,
    string? Phone = null,
    string? Airport = null,
    string? ArrivalDate = null,
    string? ArrivalTime = null,
    string? FlightNo = null,
    int? Persons = null,
    string? Subject = null);
