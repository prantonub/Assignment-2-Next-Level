
import { Request, Response, NextFunction } from "express";
import { AuthRequest } from "../../../middleware/auth.middleware";
import bookingService from "../services/booking.service";
import {
  BookingQuery,
  CreateBookingInput,
} from "../types/booking.types";

class BookingController {
  // Create booking
  createBooking = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const attendeeId = Number(req.user?.userId);

      if (!Number.isInteger(attendeeId) || attendeeId <= 0) {
        throw new Error("Invalid authenticated user");
      }

      const booking = await bookingService.createBooking(
        attendeeId,
        req.body as CreateBookingInput
      );

      res.status(201).json({
        success: true,
        message: "Booking created successfully",
        data: { booking },
      });
    } catch (error) {
      next(error);
    }
  };

  // Get my bookings
  getMyBookings = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const attendeeId = Number(req.user?.userId);

      if (!Number.isInteger(attendeeId) || attendeeId <= 0) {
        throw new Error("Invalid authenticated user");
      }

      const query: BookingQuery = {
        page: req.query.page
          ? Number(req.query.page)
          : 1,
        limit: req.query.limit
          ? Number(req.query.limit)
          : 10,
        status: req.query.status as BookingQuery["status"],
      };

      const result = await bookingService.getMyBookings(
        attendeeId,
        query
      );

      res.status(200).json({
        success: true,
        message: "Bookings retrieved successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get booking by ID
  getBookingById = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const attendeeId = Number(req.user?.userId);
      const bookingId = Number(req.params.id);

      if (!Number.isInteger(attendeeId) || attendeeId <= 0) {
        throw new Error("Invalid authenticated user");
      }

      const booking = await bookingService.getBookingById(
        bookingId,
        attendeeId
      );

      res.status(200).json({
        success: true,
        message: "Booking retrieved successfully",
        data: { booking },
      });
    } catch (error) {
      next(error);
    }
  };

  // Cancel booking
  cancelBooking = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const attendeeId = Number(req.user?.userId);
      const bookingId = Number(req.params.id);

      if (!Number.isInteger(attendeeId) || attendeeId <= 0) {
        throw new Error("Invalid authenticated user");
      }

      const booking = await bookingService.cancelBooking(
        bookingId,
        attendeeId
      );

      res.status(200).json({
        success: true,
        message: "Booking cancelled successfully",
        data: { booking },
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new BookingController();
