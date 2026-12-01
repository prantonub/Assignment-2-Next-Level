
import { PoolClient } from "pg";
import pool from "../../../config/db";
import {
  Booking,
  BookingQuery,
  CreateBookingInput,
  PaginatedBookings,
} from "../types/booking.types";

class BookingRepository {
  // Create a booking with a safe seat inventory transaction
  async create(
    attendeeId: number,
    input: CreateBookingInput
  ): Promise<Booking> {
    const client: PoolClient = await pool.connect();

    try {
      await client.query("BEGIN");

      // Lock the event row to prevent simultaneous overbooking
      const eventResult = await client.query(
        `SELECT id, organizer_id, price, available_seats
         FROM events
         WHERE id = $1
         FOR UPDATE`,
        [input.event_id]
      );

      if (eventResult.rows.length === 0) {
        throw Object.assign(new Error("Event not found"), {
          statusCode: 404,
        });
      }

      const event = eventResult.rows[0];

      if (Number(event.organizer_id) === attendeeId) {
        throw Object.assign(
          new Error("Organizers cannot book their own events"),
          { statusCode: 403 }
        );
      }

      if (Number(event.available_seats) < input.tickets_booked) {
        throw Object.assign(
          new Error("Not enough seats available"),
          { statusCode: 400 }
        );
      }

      const totalPrice =
        Number(event.price) * input.tickets_booked;

      // Reduce available seats
      await client.query(
        `UPDATE events
         SET available_seats = available_seats - $1
         WHERE id = $2`,
        [input.tickets_booked, input.event_id]
      );

      // Insert booking
      const bookingResult = await client.query(
        `INSERT INTO bookings
          (event_id, attendee_id, tickets_booked, total_price)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [
          input.event_id,
          attendeeId,
          input.tickets_booked,
          totalPrice,
        ]
      );

      await client.query("COMMIT");

      return bookingResult.rows[0] as Booking;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  // Get bookings belonging to one attendee
  async findByAttendee(
    attendeeId: number,
    query: BookingQuery
  ): Promise<PaginatedBookings> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const offset = (page - 1) * limit;

    const values: unknown[] = [attendeeId];
    let whereClause = "WHERE attendee_id = $1";

    if (query.status) {
      values.push(query.status);
      whereClause += ` AND status = $${values.length}`;
    }

    const countResult = await pool.query(
      `SELECT COUNT(*) AS total
       FROM bookings
       ${whereClause}`,
      values
    );

    const total = Number(countResult.rows[0].total);

    const result = await pool.query(
      `SELECT
         b.*,
         e.title AS event_title,
         e.date AS event_date,
         e.location AS event_location
       FROM bookings b
       JOIN events e ON e.id = b.event_id
       ${whereClause}
       ORDER BY b.created_at DESC
       LIMIT $${values.length + 1}
       OFFSET $${values.length + 2}`,
      [...values, limit, offset]
    );

    return {
      bookings: result.rows,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Find one booking belonging to an attendee
  async findById(
    bookingId: number,
    attendeeId: number
  ): Promise<Booking | null> {
    const result = await pool.query(
      `SELECT *
       FROM bookings
       WHERE id = $1 AND attendee_id = $2`,
      [bookingId, attendeeId]
    );

    return result.rows[0] ?? null;
  }

  // Cancel a booking and restore event seats safely
  async cancel(
    bookingId: number,
    attendeeId: number
  ): Promise<Booking> {
    const client: PoolClient = await pool.connect();

    try {
      await client.query("BEGIN");

      // Lock the booking row
      const bookingResult = await client.query(
        `SELECT *
         FROM bookings
         WHERE id = $1 AND attendee_id = $2
         FOR UPDATE`,
        [bookingId, attendeeId]
      );

      if (bookingResult.rows.length === 0) {
        throw Object.assign(new Error("Booking not found"), {
          statusCode: 404,
        });
      }

      const booking = bookingResult.rows[0];

      if (booking.status === "cancelled") {
        throw Object.assign(
          new Error("Booking is already cancelled"),
          { statusCode: 400 }
        );
      }

      // Lock the event row
      await client.query(
        `SELECT id
         FROM events
         WHERE id = $1
         FOR UPDATE`,
        [booking.event_id]
      );

      // Restore available seats
      await client.query(
        `UPDATE events
         SET available_seats = available_seats + $1
         WHERE id = $2`,
        [booking.tickets_booked, booking.event_id]
      );

      // Update booking status
      const updatedResult = await client.query(
        `UPDATE bookings
         SET status = 'cancelled'
         WHERE id = $1
         RETURNING *`,
        [bookingId]
      );

      await client.query("COMMIT");

      return updatedResult.rows[0] as Booking;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
}

export default new BookingRepository();
