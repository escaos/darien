export type { Space } from "./Space.types";
export type { Reservation, ReservationPage, ReservationPayload } from "./Reservation.types";
export type { Telemetry } from "./Telemetry.types";

export class ApiError extends Error {
  status?: number;
  details?: unknown;
  messageId?: string;

  constructor(message: string, status?: number, details?: unknown, messageId?: string) {
    super(message);
    // Ensure `instanceof ApiError` works reliably across runtimes/transpilers.
    Object.setPrototypeOf(this, ApiError.prototype);
    this.status = status;
    this.details = details;
    this.messageId = messageId;
  }
}
