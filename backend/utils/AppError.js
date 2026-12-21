export class AppError extends Error {
  constructor(message, statusCode = 500, details = undefined) {
    super(message);

    this.name = "AppError";
    this.statusCode = statusCode;
    // Extra fields to add to the JSON answer.
    this.details = details;
  }
}
