import { fetchTelemetry, handleApiError } from "@/lib/api";
import type { Telemetry } from "@/types";
import { useState } from "react";
import useSWR from "swr";

export const useTelemetry = () => {
  const [live, setLive] = useState(true);

  const { data, error, isLoading, mutate, isValidating } = useSWR<Telemetry[]>(
    "telemetry",
    fetchTelemetry,
    {
      refreshInterval: live ? 5000 : 0,
      revalidateOnFocus: live,
    },
  );

  return {
    telemetry: data ?? [],
    isLoading: isLoading || isValidating,
    error: error ? handleApiError(error) : undefined,
    refresh: mutate,
    live,
    toggleLive: () => setLive((prev) => !prev),
  };
};
