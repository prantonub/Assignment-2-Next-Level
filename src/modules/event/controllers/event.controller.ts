
import { Request, Response } from "express";

import { AuthRequest } from "../../../middleware/auth.middleware";

import eventService from "../services/event.service";

const getErrorResponse = (error: unknown) => {
  const err = error as Error & { statusCode?: number };

  return {
    statusCode: err.statusCode ?? 500,
    message: err.message ?? "Internal server error",
  };
};

class EventController {
  // Create event
  async createEvent(req: AuthRequest, res: Response) {
    try {
      const organizerId = Number(req.user?.userId);

      if (!Number.isInteger(organizerId) || organizerId <= 0) {
        return res.status(401).json({
          success: false,
          message: "Invalid authenticated user",
          data: null,
        });
      }

      const event = await eventService.createEvent(
        req.body,
        organizerId
      );

      return res.status(201).json({
        success: true,
        message: "Event created successfully",
        data: { event },
      });
    } catch (error) {
      const err = getErrorResponse(error);

      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
        data: null,
      });
    }
  }

  // Get all events
  async getAllEvents(req: Request, res: Response) {
    try {
      const filters = {
        search: req.query.search
          ? String(req.query.search)
          : undefined,

        category: req.query.category
          ? String(req.query.category)
          : undefined,

        page: req.query.page
          ? Number(req.query.page)
          : 1,

        limit: req.query.limit
          ? Number(req.query.limit)
          : 10,
      };

      const result = await eventService.getAllEvents(filters);

      return res.status(200).json({
        success: true,
        message: "Events retrieved successfully",
        data: result,
      });
    } catch (error) {
      const err = getErrorResponse(error);

      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
        data: null,
      });
    }
  }

  // Get event by ID
  async getEventById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid event ID",
          data: null,
        });
      }

      const event = await eventService.getEventById(id);

      return res.status(200).json({
        success: true,
        message: "Event retrieved successfully",
        data: { event },
      });
    } catch (error) {
      const err = getErrorResponse(error);

      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
        data: null,
      });
    }
  }

  // Update event
  async updateEvent(req: AuthRequest, res: Response) {
    try {
      const id = Number(req.params.id);
      const organizerId = Number(req.user?.userId);

      if (
        !Number.isInteger(id) ||
        id <= 0 ||
        !Number.isInteger(organizerId) ||
        organizerId <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid event or user ID",
          data: null,
        });
      }

      const event = await eventService.updateEvent(
        id,
        organizerId,
        req.body
      );

      return res.status(200).json({
        success: true,
        message: "Event updated successfully",
        data: { event },
      });
    } catch (error) {
      const err = getErrorResponse(error);

      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
        data: null,
      });
    }
  }

  // Delete event
  async deleteEvent(req: AuthRequest, res: Response) {
    try {
      const id = Number(req.params.id);
      const organizerId = Number(req.user?.userId);

      if (
        !Number.isInteger(id) ||
        id <= 0 ||
        !Number.isInteger(organizerId) ||
        organizerId <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid event or user ID",
          data: null,
        });
      }

      await eventService.deleteEvent(id, organizerId);

      return res.status(200).json({
        success: true,
        message: "Event deleted successfully",
        data: null,
      });
    } catch (error) {
      const err = getErrorResponse(error);

      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
        data: null,
      });
    }
  }
}

export default new EventController();
