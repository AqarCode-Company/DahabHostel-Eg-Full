using DahabHostel.Application.Abstractions;
using DahabHostel.Application.Common;
using DahabHostel.Domain.Entities;
using DahabHostel.Domain.Requests;

namespace DahabHostel.Application.Requests;

/// <summary>
/// The four public forms. Writes land in the same request tables the site
/// already used, so switching a form from a direct Supabase insert to this API
/// changes nothing downstream.
/// </summary>
public sealed class RequestSubmissionService(IRequestStore store, IClock clock)
{
    public async Task<Result> SubmitContactAsync(ContactRequestDto request, CancellationToken ct)
    {
        var problem = RequestValidation.Validate(request.Name, request.Email, request.Message, request.Website);
        if (problem is not null)
        {
            return Result.Fail(problem);
        }

        await store.AddContactMessageAsync(new ContactMessage
        {
            Name = request.Name!.Trim(),
            Email = request.Email!.Trim(),
            Subject = request.Subject?.Trim(),
            Message = request.Message!.Trim(),
            CreatedAt = clock.UtcNow
        }, ct);

        return Result.Ok();
    }

    public async Task<Result> SubmitTourRequestAsync(TourRequestDto request, CancellationToken ct)
    {
        var problem = RequestValidation.Validate(request.Name, request.Email, null, request.Website);
        if (problem is not null)
        {
            return Result.Fail(problem);
        }

        await store.AddTourRequestAsync(new TourRequest
        {
            Name = request.Name!.Trim(),
            Email = request.Email!.Trim(),
            Guests = request.Guests,
            Period = request.Period?.Trim(),
            Destinations = request.Destinations?.Trim(),
            Message = request.Message?.Trim(),
            CreatedAt = clock.UtcNow
        }, ct);

        return Result.Ok();
    }

    public async Task<Result> SubmitBookingAsync(BookingRequestDto request, CancellationToken ct)
    {
        var problem = RequestValidation.Validate(request.Name, request.Email, null, request.Website);
        if (problem is not null)
        {
            return Result.Fail(problem);
        }

        if (!BookingPeriod.IsValid(request.CheckIn, request.CheckOut))
        {
            return Result.Fail(AppError.Invalid("checkOut", "Check-out must be after check-in."));
        }

        await store.AddBookingRequestAsync(new BookingRequest
        {
            Name = request.Name!.Trim(),
            Email = request.Email!.Trim(),
            Room = request.Room?.Trim(),
            CheckIn = request.CheckIn,
            CheckOut = request.CheckOut,
            Guests = request.Guests,
            Message = request.Message?.Trim(),
            CreatedAt = clock.UtcNow
        }, ct);

        return Result.Ok();
    }

    public async Task<Result> SubmitAirportPickupAsync(AirportPickupDto request, CancellationToken ct)
    {
        var problem = RequestValidation.Validate(request.Name, request.Email, null, request.Website);
        if (problem is not null)
        {
            return Result.Fail(problem);
        }

        await store.AddAirportPickupAsync(new AirportPickup
        {
            Name = request.Name!.Trim(),
            Email = request.Email!.Trim(),
            Phone = request.Phone?.Trim(),
            Airport = request.Airport?.Trim(),
            ArrivalDate = request.ArrivalDate?.Trim(),
            ArrivalTime = request.ArrivalTime?.Trim(),
            FlightNo = request.FlightNo?.Trim(),
            Persons = request.Persons,
            CreatedAt = clock.UtcNow
        }, ct);

        return Result.Ok();
    }
}
