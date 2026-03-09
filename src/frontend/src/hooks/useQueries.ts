import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { FullRaceConfiguration } from "../backend";
import { useActor } from "./useActor";

export function useListSavedRaceSettings() {
  const { actor, isFetching } = useActor();
  return useQuery<Array<[string, bigint]>>({
    queryKey: ["savedRaceSettings"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listSavedRaceSettings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useLoadRaceSettings(name: string) {
  const { actor, isFetching } = useActor();
  return useQuery<FullRaceConfiguration | null>({
    queryKey: ["raceSettings", name],
    queryFn: async () => {
      if (!actor || !name) return null;
      return actor.loadRaceSettings(name);
    },
    enabled: !!actor && !isFetching && !!name,
  });
}

export function useSaveRaceSettings() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      config,
    }: { name: string; config: FullRaceConfiguration }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.saveRaceSettings(name, config);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savedRaceSettings"] });
    },
  });
}

export function useDeleteRaceSettings() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.deleteRaceSettings(name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savedRaceSettings"] });
    },
  });
}
