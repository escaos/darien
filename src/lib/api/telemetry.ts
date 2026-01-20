import type { Telemetry } from "@/types";
import { request } from "./client";

export const fetchTelemetry = async (): Promise<Telemetry[]> => request<Telemetry[]>("/telemetry");
