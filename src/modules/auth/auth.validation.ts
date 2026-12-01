import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().min(2).max(150),
  email: z.string().email().max(255),
  password: z.string().min(6),
  role: z.enum(["attendee", "organizer"]).optional().default("attendee"),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;