
import { AppError } from "../../../utils/app-error";
import bookingRepository from "../repositories/booking.repository";
import {
  BookingQuery,
  CreateBookingInput,
  BookingStatus,
} from "../types/booking.types";

class BookingService {
  // Validate and create a booking
  async createBooking(
    attendeeId: number,
    input: CreateBookingInput
  ) {
    if (!Number.isInteger(input.event_id) || input.event_id <= 0) {
      throw new AppError("A valid event ID is required", 400);
    }

    if (
      !Number.isInteger(input.tickets_booked) ||
      input.tickets_booked <= 0
    ) {
      throw new AppError(
        "Tickets booked must be a positive integer",
        400
      );
    }

    return bookingRepository.create(attendeeId, input);
  }

  // Get all bookings of the logged-in attendee
  async getMyBookings(
    attendeeId: number,
    query: BookingQuery
  ) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    if (!Number.isInteger(page) || page < 1) {
      throw new AppError("Page must be a positive integer", 400);
    }

    if (
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      throw new AppError("Limit must be between 1 and 100", 400);
    }

    if (
      query.status &&
      !["confirmed", "cancelled"].includes(query.status)
    ) {
      throw new AppError("Invalid booking status", 400);
    }

    return bookingRepository.findByAttendee(attendeeId, {
      page,
      limit,
      status: query.status,
    });
  }

  // Get one booking
  async getBookingById(
    bookingId: number,
    attendeeId: number
  ) {
    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      throw new AppError("Invalid booking ID", 400);
    }

    const booking = await bookingRepository.findById(
      bookingId,
      attendeeId
    );

    if (!booking) {
      throw new AppError("Booking not found", 404);
    }

    return booking;
  }

  // Cancel a booking
  async cancelBooking(
    bookingId: number,
    attendeeId: number
  ) {
    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      throw new AppError("Invalid booking ID", 400);
    }

    return bookingRepository.cancel(bookingId, attendeeId);
  }
}

export default new BookingService();
