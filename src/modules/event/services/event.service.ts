import { AppError } from "../../../utils/app-error";
import eventRepository from "../repositories/event.repository";
import { CreateEventInput, UpdateEventInput } from "../event.validation";

class EventService {
  createEvent(data: CreateEventInput, organizerId: number) {
    return eventRepository.create(data, organizerId);
  }

  getAllEvents(search?: string) {
    return eventRepository.findAll(search);
  }

  async getEventById(id: number) {
    const event = await eventRepository.findByIdWithOrganizer(id);

    if (!event) {
      throw new AppError("Event not found", 404);
    }

    return event;
  }

  updateEvent(id: number, userId: number, data: UpdateEventInput) {
    return eventRepository.update(id, userId, data);
  }

  deleteEvent(id: number, userId: number) {
    return eventRepository.delete(id, userId);
  }
}

export default new EventService();