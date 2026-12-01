
import pool from "../../../config/db";

import {
  Event,
  CreateEventInput,
  UpdateEventInput,
  EventQuery,
} from "../types/event.types";

class EventRepository {
  // Create a new event
  async create(
    data: CreateEventInput,
    organizerId: number
  ): Promise<Event> {
    const query = `
      INSERT INTO events (
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
      RETURNING *
    `;

    const values = [
      data.title,
      data.description,
      data.category,
      data.date,
      data.location,
      data.total_seats,
      data.price,
      organizerId,
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
  }

  // Find all events with search, filter and pagination
  async findAll(
    filters: EventQuery
  ): Promise<{ events: Event[]; total: number }> {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 10;
    const offset = (page - 1) * limit;

    const conditions: string[] = [];
    const values: unknown[] = [];

    if (filters.category) {
      values.push(filters.category);
      conditions.push(`category ILIKE $${values.length}`);
    }

    if (filters.search) {
      values.push(`%${filters.search}%`);
      const index = values.length;

      conditions.push(
        `(title ILIKE $${index} OR description ILIKE $${index} OR location ILIKE $${index})`
      );
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    const countQuery = `
      SELECT COUNT(*)::int AS total
      FROM events
      ${whereClause}
    `;

    const countResult = await pool.query(
      countQuery,
      values
    );

    const total = countResult.rows[0].total;

    const eventQuery = `
      SELECT *
      FROM events
      ${whereClause}
      ORDER BY date ASC
      LIMIT $${values.length + 1}
      OFFSET $${values.length + 2}
    `;

    const result = await pool.query(eventQuery, [
      ...values,
      limit,
      offset,
    ]);

    return {
      events: result.rows,
      total,
    };
  }

  // Find event by ID
  async findById(id: number): Promise<Event | null> {
    const query = `
      SELECT *
      FROM events
      WHERE id = $1
    `;

    const result = await pool.query(query, [id]);

    return result.rows[0] ?? null;
  }

  // Update event
  async update(
    id: number,
    organizerId: number,
    data: UpdateEventInput
  ): Promise<Event | null> {
    const allowedFields = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
    ] as const;

    const values: unknown[] = [];
    const updates: string[] = [];

    for (const field of allowedFields) {
      const value = data[field];

      if (value !== undefined) {
        values.push(value);

        if (field === "total_seats") {
          updates.push(
            `total_seats = $${values.length}`
          );
          updates.push(
            `available_seats = available_seats + ($${values.length} - total_seats)`
          );
        } else {
          updates.push(
            `${field} = $${values.length}`
          );
        }
      }
    }

    if (updates.length === 0) {
      return null;
    }

    values.push(id, organizerId);

    const query = `
      UPDATE events
      SET ${updates.join(", ")}
      WHERE id = $${values.length - 1}
        AND organizer_id = $${values.length}
      RETURNING *
    `;

    const result = await pool.query(query, values);

    return result.rows[0] ?? null;
  }

  // Delete event
  async delete(
    id: number,
    organizerId: number
  ): Promise<Event | null> {
    const query = `
      DELETE FROM events
      WHERE id = $1
        AND organizer_id = $2
      RETURNING *
    `;

    const result = await pool.query(query, [
      id,
      organizerId,
    ]);

    return result.rows[0] ?? null;
  }
}

export default new EventRepository();
