
import eventRepository from "../repositories/event.repository";

import {
  CreateEventInput,
  UpdateEventInput,
  EventQuery,
} from "../types/event.types";

class EventService {
  // Validate event creation data
  private validateCreateInput(data: CreateEventInput): void {
    if (
      !data.title?.trim() ||
      !data.description?.trim() ||
      !data.category?.trim() ||
      !data.date ||
      !data.location?.trim()
    ) {
      throw Object.assign(
        new Error("All required event fields must be provided"),
        { statusCode: 400 }
      );
    }

    if (Number.isNaN(Date.parse(data.date))) {
      throw Object.assign(
        new Error("Invalid event date"),
        { statusCode: 400 }
      );
    }

    if (
      !Number.isInteger(data.total_seats) ||
      data.total_seats <= 0
    ) {
      throw Object.assign(
        new Error("Total seats must be a positive integer"),
        { statusCode: 400 }
      );
    }

    if (
      !Number.isFinite(data.price) ||
      data.price < 0
    ) {
      throw Object.assign(
        new Error("Event price cannot be negative"),
        { statusCode: 400 }
      );
    }
  }

  // Create event
  async createEvent(
    data: CreateEventInput,
    organizerId: number
  ) {
    this.validateCreateInput(data);

    return eventRepository.create(data, organizerId);
  }

  // Get all events
  async getAllEvents(filters: EventQuery) {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 10;

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      throw Object.assign(
        new Error("Invalid pagination parameters"),
        { statusCode: 400 }
      );
    }

    const result = await eventRepository.findAll({
      ...filters,
      page,
      limit,
    });

    return {
      events: result.events,
      pagination: {
        total: result.total,
        page,
        limit,
        totalPages: Math.ceil(result.total / limit),
      },
    };
  }

  // Get single event
  async getEventById(id: number) {
    const event = await eventRepository.findById(id);

    if (!event) {
      throw Object.assign(
        new Error("Event not found"),
        { statusCode: 404 }
      );
    }

    return event;
  }

  // Update event
  async updateEvent(
    id: number,
    organizerId: number,
    data: UpdateEventInput
  ) {
    if (Object.keys(data).length === 0) {
      throw Object.assign(
        new Error("Provide at least one field to update"),
        { statusCode: 400 }
      );
    }

    if (
      data.date !== undefined &&
      Number.isNaN(Date.parse(data.date))
    ) {
      throw Object.assign(
        new Error("Invalid event date"),
        { statusCode: 400 }
      );
    }

    if (
      data.total_seats !== undefined &&
      (!Number.isInteger(data.total_seats) ||
        data.total_seats <= 0)
    ) {
      throw Object.assign(
        new Error("Total seats must be a positive integer"),
        { statusCode: 400 }
      );
    }

    if (
      data.price !== undefined &&
      (!Number.isFinite(data.price) || data.price < 0)
    ) {
      throw Object.assign(
        new Error("Event price cannot be negative"),
        { statusCode: 400 }
      );
    }

    for (const field of [
      "title",
      "description",
      "category",
      "location",
    ] as const) {
      if (
        data[field] !== undefined &&
        !data[field]?.trim()
      ) {
        throw Object.assign(
          new Error(`${field} cannot be empty`),
          { statusCode: 400 }
        );
      }
    }

    const event = await eventRepository.update(
      id,
      organizerId,
      data
    );

    if (!event) {
      throw Object.assign(
        new Error("Event not found or you are not the owner"),
        { statusCode: 404 }
      );
    }

    return event;
  }

  // Delete event
  async deleteEvent(id: number, organizerId: number) {
    const event = await eventRepository.delete(
      id,
      organizerId
    );

    if (!event) {
      throw Object.assign(
        new Error("Event not found or you are not the owner"),
        { statusCode: 404 }
      );
    }

    return event;
  }
}

export default new EventService();
