import { useAuthStore } from "@/src/stores/auth-store";

export function offlineOwnerScope(
  userId?: string | null,
  careHomeId?: string | null,
) {
  if (!userId || !careHomeId) return null;
  return `${userId}:${careHomeId}`;
}

export function currentOfflineOwnerScope() {
  const state = useAuthStore.getState();
  return offlineOwnerScope(state.user?.id, state.careHome?.id) ?? "signed-out";
}
