import { handleApiError, createReservation, deleteReservation, fetchReservations } from "@/lib/api";
import type { ApiError, ReservationPayload } from "@/types";
import { useCallback, useMemo, useState } from "react";
import useSWR from "swr";

type ReservationState = {
  actionError?: ApiError;
  actionLoading: boolean;
};

export const useReservations = (initialPage = 1, pageSize = 6) => {
  const [page, setPage] = useState(initialPage);
  const [state, setState] = useState<ReservationState>({
    actionLoading: false,
  });

  const { data, error, isLoading, mutate, isValidating } = useSWR(
    ["reservations", page, pageSize],
    () => fetchReservations({ page, pageSize }),
    { revalidateOnFocus: false },
  );

  const action = useMemo(
    () => ({
      isLoading: state.actionLoading,
      error: state.actionError,
      clearError: () =>
        setState((prev) => ({
          ...prev,
          actionError: undefined,
        })),
    }),
    [state.actionError, state.actionLoading],
  );

  const refresh = useCallback(() => mutate(), [mutate]);

  const create = useCallback(
    async (payload: ReservationPayload) => {
      setState({ actionLoading: true, actionError: undefined });
      try {
        await createReservation(payload);
        await mutate();
      } catch (err) {
        setState({ actionLoading: false, actionError: handleApiError(err) });
        throw err;
      }
      setState({ actionLoading: false, actionError: undefined });
    },
    [mutate],
  );

  const remove = useCallback(
    async (id: string) => {
      setState({ actionLoading: true, actionError: undefined });
      try {
        await deleteReservation(id);
        await mutate();
      } catch (err) {
        setState({ actionLoading: false, actionError: handleApiError(err) });
        throw err;
      }
      setState({ actionLoading: false, actionError: undefined });
    },
    [mutate],
  );

  const reservations = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / (data?.pageSize ?? pageSize)));

  return {
    reservations,
    page,
    total,
    totalPages,
    setPage,
    isLoading: isLoading || isValidating,
    error: error ? handleApiError(error) : undefined,
    refresh,
    create,
    remove,
    action,
  };
};
