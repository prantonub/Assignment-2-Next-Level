import { Request, Response, NextFunction } from "express";
import bookingService from "../services/booking.service";
import { createBookingSchema } from "../booking.validation";
import { parseId } from "../../../utils/parse-id";

class BookingController {
  createBooking = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = createBookingSchema.parse(req.body ?? {});
      const booking = await bookingService.createBooking(req.user!.id, input);

      res.status(201).json({
        success: true,
        message: "Tickets booked successfully",
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  };

  getMyBookings = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const bookings = await bookingService.getMyBookings(req.user!.id);

      res.status(200).json({
        success: true,
        message: "Bookings retrieved successfully",
        data: bookings,
      });
    } catch (error) {
      next(error);
    }
  };

  cancelBooking = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const bookingId = parseId(req.params.id);
      const booking = await bookingService.cancelBooking(
        bookingId,
        req.user!.id
      );

      res.status(200).json({
        success: true,
        message: "Booking cancelled successfully",
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new BookingController();