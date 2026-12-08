using System.ComponentModel.DataAnnotations.Schema;

namespace DahabHostel.Domain.Entities;

[Table("contact_messages")]
public class ContactMessage
{
    [Column("id")] public long Id { get; set; }
    [Column("name")] public string Name { get; set; } = string.Empty;
    [Column("email")] public string Email { get; set; } = string.Empty;
    [Column("subject")] public string? Subject { get; set; }
    [Column("message")] public string Message { get; set; } = string.Empty;
    [Column("created_at")] public DateTimeOffset CreatedAt { get; set; }
}

[Table("tour_requests")]
public class TourRequest
{
    [Column("id")] public long Id { get; set; }
    [Column("name")] public string Name { get; set; } = string.Empty;
    [Column("email")] public string Email { get; set; } = string.Empty;
    [Column("guests")] public int? Guests { get; set; }
    [Column("period")] public string? Period { get; set; }
    [Column("destinations")] public string? Destinations { get; set; }
    [Column("message")] public string? Message { get; set; }
    [Column("created_at")] public DateTimeOffset CreatedAt { get; set; }
}

[Table("booking_requests")]
public class BookingRequest
{
    [Column("id")] public long Id { get; set; }
    [Column("name")] public string Name { get; set; } = string.Empty;
    [Column("email")] public string Email { get; set; } = string.Empty;
    [Column("room")] public string? Room { get; set; }
    [Column("check_in")] public DateOnly? CheckIn { get; set; }
    [Column("check_out")] public DateOnly? CheckOut { get; set; }
    [Column("guests")] public int? Guests { get; set; }
    [Column("message")] public string? Message { get; set; }
    [Column("created_at")] public DateTimeOffset CreatedAt { get; set; }
}

[Table("airport_pickups")]
public class AirportPickup
{
    [Column("id")] public long Id { get; set; }
    [Column("name")] public string Name { get; set; } = string.Empty;
    [Column("email")] public string Email { get; set; } = string.Empty;
    [Column("phone")] public string? Phone { get; set; }
    [Column("airport")] public string? Airport { get; set; }
    [Column("arrival_date")] public string? ArrivalDate { get; set; }
    [Column("arrival_time")] public string? ArrivalTime { get; set; }
    [Column("flight_no")] public string? FlightNo { get; set; }
    [Column("persons")] public int? Persons { get; set; }
    [Column("created_at")] public DateTimeOffset CreatedAt { get; set; }
}
