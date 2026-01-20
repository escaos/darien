import { handleApiError } from "@/lib/api/client";
import { fetchSpace, fetchSpaces } from "@/lib/api/spaces";
import type { ApiError, Space } from "@/types";
import { useCallback, useState } from "react";
import useSWR from "swr";

type State = {
  selected?: Space;
  detailLoading: boolean;
  detailError?: ApiError;
};

export const useSpaces = () => {
  const { data, error, isLoading, mutate } = useSWR("spaces", fetchSpaces, {
    revalidateOnFocus: false,
  });

  const [state, setState] = useState<State>({
    selected: undefined,
    detailLoading: false,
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
    () => setState({ selected: undefined, detailError: undefined, detailLoading: false }),
    [],
  );

  return {
    spaces: data ?? [],
    isLoading,
    error: error ? handleApiError(error) : undefined,
    refresh,
    selectSpace,
    clearSelection,
    selectedSpace: state.selected,
    detailLoading: state.detailLoading,
    detailError: state.detailError,
  };
};
