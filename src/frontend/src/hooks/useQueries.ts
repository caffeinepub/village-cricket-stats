import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";

export function useGetPlayers() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["players"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPlayers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddPlayer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      matchesPlayed,
      totalRuns,
      totalWickets,
    }: {
      name: string;
      matchesPlayed: number;
      totalRuns: number;
      totalWickets: number;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addPlayer(
        name,
        BigInt(matchesPlayed),
        BigInt(totalRuns),
        BigInt(totalWickets),
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["players"] });
    },
  });
}

export function useUpdatePlayer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      matchesPlayed,
      totalRuns,
      totalWickets,
    }: {
      id: bigint;
      matchesPlayed: number;
      totalRuns: number;
      totalWickets: number;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updatePlayer(
        id,
        BigInt(matchesPlayed),
        BigInt(totalRuns),
        BigInt(totalWickets),
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["players"] });
    },
  });
}

export function useDeletePlayer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.deletePlayer(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["players"] });
    },
  });
}

export function useClearAllPlayers() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not ready");
      return actor.clearAllPlayers();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["players"] });
    },
  });
}
