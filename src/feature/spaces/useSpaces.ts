import { handleApiError } from "@/lib/api/client";
import { type CreateSpacePayload, createSpace, fetchSpace, fetchSpaces } from "@/lib/api/spaces";
import type { ApiError, Space } from "@/types";
import { useCallback, useState } from "react";
import useSWR from "swr";

type State = {
  selected?: Space;
  detailLoading: boolean;
  detailError?: ApiError;
  actionLoading: boolean;
  actionError?: ApiError;
};

export const useSpaces = () => {
  const { data, error, isLoading, mutate } = useSWR("spaces", fetchSpaces, {
    revalidateOnFocus: false,
  });

  const [state, setState] = useState<State>({
    selected: undefined,
    detailLoading: false,
    actionLoading: false,
  });

  const refresh = useCallback(() => mutate(), [mutate]);

  const selectSpace = useCallback(async (spaceId: string) => {
    if (!spaceId) return;
    setState((prev) => ({ ...prev, detailLoading: true, detailError: undefined }));
    try {
      const space = await fetchSpace(spaceId);
      setState({ selected: space, detailLoading: false, detailError: undefined });
    } catch (err) {
      setState({
        selected: undefined,
        detailLoading: false,
        detailError: handleApiError(err),
      });
    }
  }, []);

  const clearSelection = useCallback(
    () =>
      setState((prev) => ({
        ...prev,
        selected: undefined,
        detailError: undefined,
        detailLoading: false,
      })),
    [],
  );

  const create = useCallback(
    async (payload: CreateSpacePayload) => {
      setState((prev) => ({ ...prev, actionLoading: true, actionError: undefined }));
      try {
        await createSpace(payload);
        await mutate();
      } catch (err) {
        setState((prev) => ({ ...prev, actionLoading: false, actionError: handleApiError(err) }));
        throw err;
      }
      setState((prev) => ({ ...prev, actionLoading: false, actionError: undefined }));
    },
    [mutate],
  );

  return {
    spaces: data ?? [],
    isLoading,
    error: error ? handleApiError(error) : undefined,
    refresh,
    selectSpace,
    clearSelection,
    create,
    selectedSpace: state.selected,
    detailLoading: state.detailLoading,
    detailError: state.detailError,
    action: {
      isLoading: state.actionLoading,
      error: state.actionError,
      clearError: () => setState((prev) => ({ ...prev, actionError: undefined })),
    },
  };
};
