import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { categoriesApi, brandsApi, sportsApi, fitnessGoalsApi } from "../api/catalog.api";
import { queryKeys } from "../lib/queryKeys";
import { getErrorMessage } from "../utils/getErrorMessage";

// queryKeys.categories/brands/sports/fitnessGoals are the SAME cache entries the
// Product form's option selects read from (see hooks/useCatalogOptions.js), so
// invalidating them here also refreshes those dropdowns — no separate call needed.
function makeEntityHooks(entityName, queryKey, api) {
  function useList() {
    return useQuery({ queryKey, queryFn: api.list });
  }

  function useCreate() {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: (payload) => api.create(payload),
      onSuccess: () => {
        toast.success(`${entityName} created`);
        queryClient.invalidateQueries({ queryKey });
      },
      onError: (error) => toast.error(getErrorMessage(error)),
    });
  }

  function useUpdate() {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: ({ id, payload }) => api.update(id, payload),
      onSuccess: () => {
        toast.success(`${entityName} updated`);
        queryClient.invalidateQueries({ queryKey });
      },
      onError: (error) => toast.error(getErrorMessage(error)),
    });
  }

  function useDelete() {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: (id) => api.remove(id),
      onSuccess: () => {
        toast.success(`${entityName} deleted`);
        queryClient.invalidateQueries({ queryKey });
      },
      onError: (error) => toast.error(getErrorMessage(error)),
    });
  }

  return { useList, useCreate, useUpdate, useDelete };
}

const categoryHooks = makeEntityHooks("Category", queryKeys.categories, categoriesApi);
const brandHooks = makeEntityHooks("Brand", queryKeys.brands, brandsApi);
const sportHooks = makeEntityHooks("Sport", queryKeys.sports, sportsApi);
const fitnessGoalHooks = makeEntityHooks("Fitness goal", queryKeys.fitnessGoals, fitnessGoalsApi);

export const useCategories = categoryHooks.useList;
export const useCreateCategory = categoryHooks.useCreate;
export const useUpdateCategory = categoryHooks.useUpdate;
export const useDeleteCategory = categoryHooks.useDelete;

export const useBrands = brandHooks.useList;
export const useCreateBrand = brandHooks.useCreate;
export const useUpdateBrand = brandHooks.useUpdate;
export const useDeleteBrand = brandHooks.useDelete;

export const useSports = sportHooks.useList;
export const useCreateSport = sportHooks.useCreate;
export const useUpdateSport = sportHooks.useUpdate;
export const useDeleteSport = sportHooks.useDelete;

export const useFitnessGoals = fitnessGoalHooks.useList;
export const useCreateFitnessGoal = fitnessGoalHooks.useCreate;
export const useUpdateFitnessGoal = fitnessGoalHooks.useUpdate;
export const useDeleteFitnessGoal = fitnessGoalHooks.useDelete;
