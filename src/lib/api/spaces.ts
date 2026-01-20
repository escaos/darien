import type { Space } from "@/types";
import { request } from "./client";

export const fetchSpaces = async (): Promise<Space[]> => request<Space[]>("/spaces");

export const fetchSpace = async (id: string): Promise<Space> => request<Space>(`/spaces/${id}`);
