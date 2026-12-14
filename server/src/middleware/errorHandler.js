import { ZodError } from "zod";

export class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function notFoundHandler(_request, _response, next) {
  next(new HttpError(404, "Route not found"));
}

export function errorHandler(error, _request, response, _next) {
  void _next;
  if (error instanceof ZodError) {
    return response.status(400).json({
      error: "Validation failed",
      details: error.issues.map(({ path, message }) => ({
        field: path.join("."),
        message,
      })),
    });
  }

  if (error?.code === 11000) {
    return response.status(409).json({ error: "An account with that email already exists" });
  }

  const statusCode = Number.isInteger(error?.statusCode)
    ? error.statusCode
    : Number.isInteger(error?.status) && error.status >= 400 && error.status < 500
      ? error.status
      : 500;
  const message =
    error instanceof HttpError
      ? error.message
      : statusCode === 413
        ? "Request body is too large"
        : statusCode < 500
          ? "Invalid request"
          : "An unexpected server error occurred";

  if (statusCode >= 500) {
    console.error(error);
  }

  return response.status(statusCode).json({ error: message });
}
