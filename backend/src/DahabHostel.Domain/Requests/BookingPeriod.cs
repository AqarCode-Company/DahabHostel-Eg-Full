namespace DahabHostel.Domain.Requests;

public static class BookingPeriod
{
    /// <summary>
    /// A stay is valid when the dates are ordered. Either date may be missing,
    /// which the old dashboard treated as "not decided yet".
    /// </summary>
    public static bool IsValid(DateOnly? checkIn, DateOnly? checkOut) =>
        checkIn is null || checkOut is null || checkOut > checkIn;
}
