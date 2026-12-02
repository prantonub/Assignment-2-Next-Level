import { AppError } from "./app-error";

// Parses a positive-integer path parameter, otherwise throws 400
export const parseId = (value: unknown, field = "id"): number => {
  const raw = Array.isArray(value) ? value[0] : value;

  if (typeof raw !== "string" || !/^[1-9]\d*$/.test(raw)) {
    throw new AppError("Validation Error", 400, [
      { field, message: "Must be a positive integer" },
    ]);
  }

  const id = Number(raw);

  if (!Number.isSafeInteger(id) || id > 2147483647) {
    throw new AppError("Validation Error", 400, [
      { field, message: "Must be a positive integer" },
    ]);
  }

  return id;
};