"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";

export function useUserActions(onDone?: () => void) {
  const queryClient = useQueryClient();
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["admin"] });
    queryClient.invalidateQueries({ queryKey: ["stats"] });
  };
  const setStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "active" | "inactive" }) =>
      api(`/api/admin/users/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
    onSuccess: (_d, v) => {
      toast.success(v.status === "inactive" ? "Account deactivated and signed out" : "Account activated");
      refresh();
      onDone?.();
    },
    onError: (e) => toast.error(errorMessage(e, "Couldn't change the account status")),
  });
  const setRole = useMutation({
    mutationFn: ({ id, role }: { id: string; role: "manager" | "admin" }) =>
      api(`/api/admin/users/${id}/role`, { method: "PATCH", body: JSON.stringify({ role }) }),
    onSuccess: (_d, v) => {
      toast.success(v.role === "manager" ? "They're now a catering manager" : "They're now an admin");
      refresh();
      onDone?.();
    },
    onError: (e) => toast.error(errorMessage(e, "Couldn't change the role")),
  });
  return { setStatus, setRole };
}
