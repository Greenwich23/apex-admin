import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  deleteProductImage,
  addVariant,
  updateVariant,
  deleteVariant,
} from "../api/product.api";
import { queryKeys } from "../lib/queryKeys";
import { getErrorMessage } from "../utils/getErrorMessage";

export function useProducts(filters) {
  return useQuery({
    queryKey: queryKeys.products(filters),
    queryFn: () => getProducts(filters),
    placeholderData: keepPreviousData,
  });
}

export function useProduct(id) {
  return useQuery({
    queryKey: queryKeys.product(id),
    queryFn: () => getProduct(id),
    enabled: !!id,
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData) => createProduct(formData),
    onSuccess: () => {
      toast.success("Product created");
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, formData }) => updateProduct(id, formData),
    onSuccess: (_data, variables) => {
      toast.success("Product updated");
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.product(variables.id) });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => deleteProduct(id),
    onSuccess: () => {
      toast.success("Product deleted");
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDeleteProductImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, imageId }) => deleteProductImage(id, imageId),
    onSuccess: (_data, variables) => {
      toast.success("Image removed");
      queryClient.invalidateQueries({ queryKey: queryKeys.product(variables.id) });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useAddVariant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, formData }) => addVariant(id, formData),
    onSuccess: (_data, variables) => {
      toast.success("Variant added");
      queryClient.invalidateQueries({ queryKey: queryKeys.product(variables.id) });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateVariant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, variantId, body }) => updateVariant(id, variantId, body),
    onSuccess: (_data, variables) => {
      toast.success("Variant updated");
      queryClient.invalidateQueries({ queryKey: queryKeys.product(variables.id) });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDeleteVariant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, variantId }) => deleteVariant(id, variantId),
    onSuccess: (_data, variables) => {
      toast.success("Variant deleted");
      queryClient.invalidateQueries({ queryKey: queryKeys.product(variables.id) });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
