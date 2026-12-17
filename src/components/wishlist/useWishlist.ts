"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { ApiResponse } from "@/types/catalog";

const IDS_KEY = ["wishlist", "ids"] as const;

export function useWishlistIds(enabled: boolean) {
  return useQuery({
    queryKey: IDS_KEY,
    queryFn: async () => new Set((await api<ApiResponse<string[]>>("/api/wishlist/ids")).data),
    enabled,
    staleTime: 60_000,
  });
}

// Saves or removes a package. The heart changes at once and rolls back if the server refuses.
export function useToggleWishlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ packageId, save }: { packageId: string; save: boolean }) =>
      api(`/api/wishlist/${packageId}`, { method: save ? "PUT" : "DELETE" }),
    onMutate: async ({ packageId, save }) => {
      await queryClient.cancelQueries({ queryKey: IDS_KEY });
      const previous = queryClient.getQueryData<Set<string>>(IDS_KEY);
      const next = new Set(previous);
      if (save) next.add(packageId);
      else next.delete(packageId);
      queryClient.setQueryData(IDS_KEY, next);
      return { previous };
    },
    onError: (_error, _vars, context) => queryClient.setQueryData(IDS_KEY, context?.previous),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["wishlist"] }),
  });
}
