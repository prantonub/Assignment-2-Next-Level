import { Request, Response, NextFunction, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "../utils/app-error";

interface JwtPayload {
  id: number;
  role: "attendee" | "organizer";
}

export type AuthRequest = Request;

const authMiddleware: RequestHandler = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.trim()) {
    return next(new AppError("Authentication token is required", 401));
  }

  // Accepts both "Bearer <token>" and "<token>"
  const parts = authHeader.trim().split(/\s+/);
  let token: string | undefined;

  if (parts.length === 1) {
    token = parts[0];
  } else if (parts.length === 2 && parts[0].toLowerCase() === "bearer") {
    token = parts[1];
  }

  if (!token) {
    return next(new AppError("Invalid authentication token", 401));
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as unknown as JwtPayload;

    if (
      typeof decoded !== "object" ||
      typeof decoded.id !== "number" ||
      !["attendee", "organizer"].includes(decoded.role)
    ) {
      return next(new AppError("Invalid authentication token", 401));
    }

    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch {
    next(new AppError("Invalid or expired authentication token", 401));
  }
};

export default authMiddleware;