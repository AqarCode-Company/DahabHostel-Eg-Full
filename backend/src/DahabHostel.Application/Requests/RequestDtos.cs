namespace DahabHostel.Application.Requests;

public sealed record ContactRequestDto(string? Name, string? Email, string? Subject, string? Message, string? Website);

public sealed record TourRequestDto(string? Name, string? Email, int? Guests, string? Period, string? Destinations, string? Message, string? Website);

public sealed record BookingRequestDto(string? Name, string? Email, string? Room, DateOnly? CheckIn, DateOnly? CheckOut, int? Guests, string? Message, string? Website);

public sealed record AirportPickupDto(string? Name, string? Email, string? Phone, string? Airport, string? ArrivalDate, string? ArrivalTime, string? FlightNo, int? Persons, string? Website);

/// <summary>
/// One row of the admin request inbox, whichever table it came from. The member
/// names match the entity properties the dashboard already reads.
/// </summary>
public sealed record RequestRow(
    long Id,
    string Name,
    string Email,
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
    string? Subject = null,
    DateTimeOffset CreatedAt = default);

public sealed record RequestActivity(string Type, long Id, string Name, string Email, string? Detail, DateTimeOffset CreatedAt, string? Status);
