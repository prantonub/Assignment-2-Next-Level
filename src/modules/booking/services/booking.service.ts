import bookingRepository from "../repositories/booking.repository";
import { CreateBookingInput } from "../booking.validation";

class BookingService {
  createBooking(attendeeId: number, input: CreateBookingInput) {
    return bookingRepository.create(attendeeId, input);
  }

  getMyBookings(attendeeId: number) {
    return bookingRepository.findByAttendee(attendeeId);
  }

  cancelBooking(bookingId: number, attendeeId: number) {
    return bookingRepository.cancel(bookingId, attendeeId);
  }
}

export default new BookingService();