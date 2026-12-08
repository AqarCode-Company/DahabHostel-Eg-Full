namespace DahabHostel.Application.Requests;

/// <summary>
/// The four request tables the inbox pages over. Parsing lives here so the API
/// and the tests agree on what a valid kind string is.
/// </summary>
public enum RequestKind
{
    Bookings,
    TourRequests,
    Pickups,
    Contacts
}

public static class RequestKindParser
{
    public static bool TryParse(string? value, out RequestKind kind)
    {
        switch (value)
        {
            case "bookings":
                kind = RequestKind.Bookings;
                return true;
            case "tour-requests":
                kind = RequestKind.TourRequests;
                return true;
            case "pickups":
                kind = RequestKind.Pickups;
                return true;
            case "contacts":
                kind = RequestKind.Contacts;
                return true;
            default:
                kind = default;
                return false;
        }
    }

    public static string ToSegment(this RequestKind kind) => kind switch
    {
        RequestKind.Bookings => "bookings",
        RequestKind.TourRequests => "tour-requests",
        RequestKind.Pickups => "pickups",
        _ => "contacts"
    };

    public static string ToLabel(this RequestKind kind) => kind switch
    {
        RequestKind.Bookings => "booking",
        RequestKind.TourRequests => "tour_request",
        RequestKind.Pickups => "pickup",
        _ => "contact"
    };
}
