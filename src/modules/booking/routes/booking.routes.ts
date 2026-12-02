
import { Router } from "express";
import bookingController from "../controllers/booking.controller";
import authMiddleware from "../../../middleware/auth.middleware";
import authorizeRoles from "../../../middleware/role.middleware";

const router = Router();

// All booking routes require an authenticated attendee or organizer
router.use(authMiddleware, authorizeRoles("attendee", "organizer"));

// Create a booking
router.post("/", bookingController.createBooking);

// Get all bookings of the logged-in attendee
router.get("/", bookingController.getMyBookings);

// Get a specific booking
router.get("/:id", bookingController.getBookingById);

// Cancel a booking
router.patch("/:id/cancel", bookingController.cancelBooking);

export default router;
