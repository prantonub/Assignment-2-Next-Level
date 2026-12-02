import { z } from "zod";

const requiredText = (max: number) =>
  z
    .string({ error: "Required" })
    .trim()
    .min(1, "Must not be empty")
    .max(max, `Must be at most ${max} characters`);

const dateField = z
  .string({ error: "Required" })
  .refine((v) => !Number.isNaN(Date.parse(v)), "Must be a valid date");

export const createEventSchema = z.object({
  title: requiredText(255),
  description: requiredText(10000),
  category: requiredText(100),
  date: dateField,
  location: requiredText(1000),
  total_seats: z
    .number({ error: "Must be a number" })
    .int("Must be an integer")
    .min(1, "Must be greater than 0")
    .max(2147483647, "Too large"),
  price: z
    .number({ error: "Must be a number" })
    .min(0, "Must be 0 or greater")
    .max(99999999.99, "Too large"),
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;