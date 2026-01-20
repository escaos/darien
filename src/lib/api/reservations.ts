import type { Reservation, ReservationPage, ReservationPayload } from "@/types";
import { request } from "./client";

export const fetchReservations = async (
  params: {
    page?: number;
    pageSize?: number;
  } = {},
): Promise<ReservationPage> =>
  request<ReservationPage>("/reservation", {
    query: {
      page: params.page ?? 1,
      pageSize: params.pageSize ?? 6,
    },
  });

export const createReservation = async (payload: ReservationPayload): Promise<Reservation> =>
  request<Reservation>("/reservation", { method: "POST", body: payload });

export const deleteReservation = async (id: string): Promise<void> =>
  request<void>(`/reservation/${id}`, { method: "DELETE" });
