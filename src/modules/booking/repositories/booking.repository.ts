import pool from "../../../config/db";
import { AppError } from "../../../utils/app-error";
import { CreateBookingInput } from "../booking.validation";
import { Booking, BookingWithEvent } from "../types/booking.types";

class BookingRepository {
  // Create a booking inside a transaction (row lock prevents overbooking)
  async create(
    attendeeId: number,
    input: CreateBookingInput
  ): Promise<Booking> {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const eventResult = await client.query(
        `SELECT id, organizer_id, price, available_seats, date
         FROM events
         WHERE id = $1
         FOR UPDATE`,
        [input.event_id]
      );

      const event = eventResult.rows[0];

      if (!event) {
        throw new AppError("Event not found", 404);
      }

      if (Number(event.organizer_id) === attendeeId) {
        throw new AppError("Organizers cannot book their own events", 403);
      }

      if (new Date(event.date).getTime() <= Date.now()) {
        throw new AppError("Cannot book an event that has already passed", 400);
      }

      if (Number(event.available_seats) < input.tickets_booked) {
        throw new AppError("Insufficient available seats for this event", 400);
      }

      await client.query(
        `UPDATE events
         SET available_seats = available_seats - $1,
             updated_at = NOW()
         WHERE id = $2`,
        [input.tickets_booked, input.event_id]
      );

      // total_price = event.price * tickets_booked, computed in SQL (exact decimal math)
      const bookingResult = await client.query(
        `INSERT INTO bookings
           (event_id, attendee_id, tickets_booked, total_price)
         VALUES ($1, $2, $3, ROUND($4::numeric * $3::int, 2))
         RETURNING *`,
        [input.event_id, attendeeId, input.tickets_booked, event.price]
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

  // Bookings of one user (newest first) with nested event (JOIN)
  async findByAttendee(attendeeId: number): Promise<BookingWithEvent[]> {
    const result = await pool.query(
      `SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
              e.id AS e_id, e.title AS e_title,
              e.date AS e_date, e.location AS e_location
       FROM bookings b
       JOIN events e ON e.id = b.event_id
       WHERE b.attendee_id = $1
       ORDER BY b.created_at DESC, b.id DESC`,
      [attendeeId]
    );

    return result.rows.map((row) => ({
      id: row.id,
      event: {
        id: row.e_id,
        title: row.e_title,
        date: row.e_date,
        location: row.e_location,
      },
      tickets_booked: row.tickets_booked,
      total_price: row.total_price,
      status: row.status,
      created_at: row.created_at,
    }));
  }

  // Cancel a booking and give the seats back
  async cancel(bookingId: number, attendeeId: number): Promise<Booking> {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const bookingResult = await client.query(
        `SELECT * FROM bookings WHERE id = $1 FOR UPDATE`,
        [bookingId]
      );

      const booking = bookingResult.rows[0];

      if (!booking) {
        throw new AppError("Booking not found", 404);
      }

      if (Number(booking.attendee_id) !== attendeeId) {
        throw new AppError("You are not allowed to cancel this booking", 403);
      }

      if (booking.status === "cancelled") {
        throw new AppError("Booking is already cancelled", 409);
      }

      const eventResult = await client.query(
        `SELECT id, date FROM events WHERE id = $1 FOR UPDATE`,
        [booking.event_id]
      );

      const event = eventResult.rows[0];

      if (!event) {
        throw new AppError("Event not found", 404);
      }

      if (new Date(event.date).getTime() <= Date.now()) {
        throw new AppError(
          "Cannot cancel a booking after the event has started",
          400
        );
      }

      await client.query(
        `UPDATE events
         SET available_seats = available_seats + $1,
             updated_at = NOW()
         WHERE id = $2`,
        [booking.tickets_booked, booking.event_id]
      );

      const updated = await client.query(
        `UPDATE bookings
         SET status = 'cancelled', updated_at = NOW()
         WHERE id = $1
         RETURNING *`,
        [bookingId]
      );

      await client.query("COMMIT");

      return updated.rows[0] as Booking;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
}

export default new BookingRepository();