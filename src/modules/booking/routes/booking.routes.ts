import { Router } from "express";
import bookingController from "../controllers/booking.controller";
import authMiddleware from "../../../middleware/auth.middleware";
import authorizeRoles from "../../../middleware/role.middleware";

const router = Router();

router.use(authMiddleware, authorizeRoles("attendee", "organizer"));

// POST /api/v1/bookings
router.post("/", bookingController.createBooking);

// GET /api/v1/bookings
router.get("/", bookingController.getMyBookings);

// PATCH /api/v1/bookings/:id/cancel
router.patch("/:id/cancel", bookingController.cancelBooking);

export default router;