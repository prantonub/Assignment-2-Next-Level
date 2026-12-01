
import { Router } from "express";

import eventController from "../controllers/event.controller";

import authMiddleware from "../../../middleware/auth.middleware";
import authorizeRoles from "../../../middleware/role.middleware";

const router = Router();

// Public routes
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventById);

// Organizer-only routes
router.post(
  "/",
  authMiddleware,
  authorizeRoles("organizer"),
  eventController.createEvent
);

router.patch(
  "/:id",
  authMiddleware,
  authorizeRoles("organizer"),
  eventController.updateEvent
);

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("organizer"),
  eventController.deleteEvent
);

export default router;
