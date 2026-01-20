export interface Reservation {
  id: string;
  spaceId: string;
  spaceName?: string;
  userName: string;
  userEmail?: string;
  startTime: string;
  endTime: string;
  status?: string;
  notes?: string;
}

export interface ReservationPayload {
  spaceId: string;
  userName: string;
  userEmail: string;
  startTime: string;
  endTime: string;
  notes?: string;
}

export interface ReservationPage {
  data: Reservation[];
  total: number;
  page: number;
  pageSize: number;
};
