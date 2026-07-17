import { useQuery } from "@tanstack/react-query";
import {
  getCategoryOptions,
  getBrandOptions,
  getSportOptions,
  getFitnessGoalOptions,
} from "../api/product.api";
import { queryKeys } from "../lib/queryKeys";

const STALE_TIME = 1000 * 60 * 10;

export function useCategoryOptions() {
  return useQuery({
    queryKey: queryKeys.categories,
    queryFn: getCategoryOptions,
    staleTime: STALE_TIME,
  });
}

export function useBrandOptions() {
  return useQuery({
    queryKey: queryKeys.brands,
    queryFn: getBrandOptions,
    staleTime: STALE_TIME,
  });
}

export function useSportOptions() {
  return useQuery({
    queryKey: queryKeys.sports,
    queryFn: getSportOptions,
    staleTime: STALE_TIME,
  });
}

export function useFitnessGoalOptions() {
  return useQuery({
    queryKey: queryKeys.fitnessGoals,
    queryFn: getFitnessGoalOptions,
    staleTime: STALE_TIME,
  });
}
