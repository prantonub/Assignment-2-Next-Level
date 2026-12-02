import { PoolClient } from "pg";
import pool from "../../../config/db";
import { AppError } from "../../../utils/app-error";
import { CreateEventInput, UpdateEventInput } from "../event.validation";
import { Event, EventWithOrganizer } from "../types/event.types";

class EventRepository {
  // Create event (available_seats = total_seats)
  async create(data: CreateEventInput, organizerId: number): Promise<Event> {
    const result = await pool.query(
      `INSERT INTO events
        (title, description, category, date, location,
         total_seats, available_seats, price, organizer_id)
       VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
       RETURNING *`,
      [
        data.title,
        data.description,
        data.category,
        data.date,
        data.location,
        data.total_seats,
        data.price,
        organizerId,
      ]
    );

    return result.rows[0];
  }

  // All events, optional case-insensitive partial search on title/description
  async findAll(search?: string): Promise<Event[]> {
    const values: unknown[] = [];
    let where = "";

    if (search) {
      // escape LIKE wildcards so they are matched literally
      values.push(`%${search.replace(/[\\%_]/g, "\\$&")}%`);
      where = "WHERE title ILIKE $1 OR description ILIKE $1";
    }

    const result = await pool.query(
      `SELECT * FROM events
       ${where}
       ORDER BY created_at DESC, id DESC`,
      values
    );

    return result.rows;
  }

  // Single event with organizer details (JOIN)
  async findByIdWithOrganizer(id: number): Promise<EventWithOrganizer | null> {
    const result = await pool.query(
      `SELECT e.*,
              u.id AS org_id, u.name AS org_name, u.email AS org_email
       FROM events e
       JOIN users u ON u.id = e.organizer_id
       WHERE e.id = $1`,
      [id]
    );

    const row = result.rows[0];
    if (!row) return null;

    const { org_id, org_name, org_email, ...event } = row;

    return {
      ...event,
      organizer: { id: org_id, name: org_name, email: org_email },
    } as EventWithOrganizer;
  }

  // Locks the event row and checks existence (404) and ownership (403)
  private async lockOwnedEvent(
    client: PoolClient,
    id: number,
    userId: number
  ): Promise<Event> {
    const result = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [id]
    );

    const event = result.rows[0] as Event | undefined;

    if (!event) {
      throw new AppError("Event not found", 404);
    }

    if (Number(event.organizer_id) !== userId) {
      throw new AppError("You are not allowed to modify this event", 403);
    }

    return event;
  }

  // Update only provided fields; recalculate seats when total_seats changes
  async update(
    id: number,
    userId: number,
    data: UpdateEventInput
  ): Promise<Event> {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      await this.lockOwnedEvent(client, id, userId);

      const sets: string[] = [];
      const values: unknown[] = [];

      const fields = [
        "title",
        "description",
        "category",
        "date",
        "location",
        "total_seats",
        "price",
      ] as const;

      for (const field of fields) {
        const value = data[field];
        if (value !== undefined) {
          values.push(value);
          sets.push(`${field} = $${values.length}`);
        }
      }

      if (data.total_seats !== undefined) {
        const soldResult = await client.query(
          `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
           FROM bookings
           WHERE event_id = $1 AND status = 'confirmed'`,
          [id]
        );

        const sold: number = soldResult.rows[0].sold;
        const newAvailable = data.total_seats - sold;

        if (newAvailable < 0) {
          throw new AppError(
            "Total seats cannot be lower than the tickets already sold",
            400
          );
        }

        values.push(newAvailable);
        sets.push(`available_seats = $${values.length}`);
      }

      sets.push("updated_at = NOW()");
      values.push(id);

      const result = await client.query(
        `UPDATE events
         SET ${sets.join(", ")}
         WHERE id = $${values.length}
         RETURNING *`,
        values
      );

      await client.query("COMMIT");

      return result.rows[0] as Event;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  // Delete event unless it has confirmed bookings
  async delete(id: number, userId: number): Promise<void> {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      await this.lockOwnedEvent(client, id, userId);

      const confirmed = await client.query(
        `SELECT 1 FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'
         LIMIT 1`,
        [id]
      );

      if (confirmed.rows.length > 0) {
        throw new AppError(
          "Cannot delete an event that has confirmed bookings",
          400
        );
      }

      // cancelled bookings are removed by ON DELETE CASCADE
      await client.query(`DELETE FROM events WHERE id = $1`, [id]);

      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
}

export default new EventRepository();