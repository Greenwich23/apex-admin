import { useQuery } from "@tanstack/react-query";
import { getDashboard, getLowStock } from "../api/dashboard.api";
import { queryKeys } from "../lib/queryKeys";

const DASHBOARD_STALE_TIME = 1000 * 60 * 2;

export function useDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: getDashboard,
    staleTime: DASHBOARD_STALE_TIME,
  });
}

export function useLowStock(threshold = 10) {
  return useQuery({
    queryKey: ["dashboard", "low-stock", threshold],
    queryFn: () => getLowStock(threshold),
  });
}
