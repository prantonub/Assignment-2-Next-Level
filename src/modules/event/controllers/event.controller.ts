import { Request, Response, NextFunction } from "express";
import eventService from "../services/event.service";
import { createEventSchema, updateEventSchema } from "../event.validation";
import { parseId } from "../../../utils/parse-id";

class EventController {
  createEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = createEventSchema.parse(req.body ?? {});
      // organizer_id always comes from the token, never from the body
      const event = await eventService.createEvent(data, req.user!.id);

      res.status(201).json({
        success: true,
        message: "Event created successfully",
        data: event,
      });
    } catch (error) {
      next(error);
    }
  };

  getAllEvents = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const raw = req.query.search;
      const search =
        typeof raw === "string" && raw.trim() ? raw.trim() : undefined;

      const events = await eventService.getAllEvents(search);

      res.status(200).json({
        success: true,
        message: "Events retrieved successfully",
        data: events,
      });
    } catch (error) {
      next(error);
    }
  };

  getEventById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseId(req.params.id);
      const event = await eventService.getEventById(id);

      res.status(200).json({
        success: true,
        message: "Event retrieved successfully",
        data: event,
      });
    } catch (error) {
      next(error);
    }
  };

  updateEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseId(req.params.id);
      const data = updateEventSchema.parse(req.body ?? {});
      const event = await eventService.updateEvent(id, req.user!.id, data);

      res.status(200).json({
        success: true,
        message: "Event updated successfully",
        data: event,
      });
    } catch (error) {
      next(error);
    }
  };

  deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseId(req.params.id);
      await eventService.deleteEvent(id, req.user!.id);

      res.status(200).json({
        success: true,
        message: "Event deleted successfully",
        data: null,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new EventController();