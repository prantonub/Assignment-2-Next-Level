import { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/app-error";

const globalErrorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  let statusCode = 500;
  let message = "Internal Server Error";
  let errors: { field: string; message: string }[] | undefined;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err instanceof ZodError) {
    statusCode = 400;
    message = "Validation Error";
    errors = err.issues.map((issue) => ({
      field: issue.path.join(".") || "body",
      message: issue.message,
    }));
  } else if (err instanceof SyntaxError && "body" in err) {
    statusCode = 400;
    message = "Invalid JSON request body";
  } else if (err && typeof err === "object" && "code" in err) {
    // PostgreSQL errors: never expose raw SQL details
    const code = String((err as { code: unknown }).code);

    if (code === "23505") {
      statusCode = 409;
      message = "Resource already exists";
    } else if (["23514", "23503", "23502", "22P02", "22003"].includes(code)) {
      statusCode = 400;
      message = "Invalid request data";
    }
  }

  if (statusCode === 500) {
    console.error("Unexpected error:", err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
  });
};

export default globalErrorHandler;