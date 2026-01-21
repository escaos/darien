import type { Space } from "@/types";
import { request } from "./client";

export const fetchSpaces = async (): Promise<Space[]> => request<Space[]>("/spaces");

export const fetchSpace = async (id: string): Promise<Space> => request<Space>(`/spaces/${id}`);

export type CreateSpacePayload = {
  name: string;
  capacity: number;
  description?: string;
  location?: string;
  placeNumber: string;
  reference?: string;
};

export const createSpace = async (payload: CreateSpacePayload): Promise<Space> =>
  request<Space>("/spaces", { method: "POST", body: payload });
