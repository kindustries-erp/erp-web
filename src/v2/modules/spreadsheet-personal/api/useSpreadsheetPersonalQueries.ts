import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { spreadsheetPersonalApi } from "./spreadsheetPersonalApi";
import type {
  QuerySpreadsheetPersonalParams,
  SaveSpreadsheetPersonalPayload,
} from "./spreadsheetPersonalApi.types";

export const spreadsheetPersonalKeys = {
  all: ["spreadsheet-personal"] as const,
  list: (params: QuerySpreadsheetPersonalParams) =>
    [...spreadsheetPersonalKeys.all, "list", params] as const,
  detail: (id: string) =>
    [...spreadsheetPersonalKeys.all, "detail", id] as const,
  /** Key chung của mutation tạo/cập nhật (để biết đang lưu). */
  save: ["spreadsheet-personal", "save"] as const,
};

export function useSpreadsheetPersonalListQuery(
  params: QuerySpreadsheetPersonalParams,
  enabled = true,
) {
  return useQuery({
    queryKey: spreadsheetPersonalKeys.list(params),
    queryFn: () => spreadsheetPersonalApi.list(params),
    enabled,
  });
}

export function useSpreadsheetPersonalDetailQuery(id?: string | null) {
  return useQuery({
    queryKey: spreadsheetPersonalKeys.detail(id ?? ""),
    queryFn: () => spreadsheetPersonalApi.getById(id as string),
    enabled: Boolean(id),
  });
}

export function useSpreadsheetPersonalMutations() {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: spreadsheetPersonalKeys.all });

  const createMutation = useMutation({
    mutationKey: spreadsheetPersonalKeys.save,
    mutationFn: (payload: SaveSpreadsheetPersonalPayload) =>
      spreadsheetPersonalApi.create(payload),
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationKey: spreadsheetPersonalKeys.save,
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<SaveSpreadsheetPersonalPayload>;
    }) => spreadsheetPersonalApi.update(id, payload),
    onSuccess: invalidate,
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => spreadsheetPersonalApi.duplicate(id),
    onSuccess: invalidate,
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => spreadsheetPersonalApi.remove(id),
    onSuccess: invalidate,
  });

  const restoreMutation = useMutation({
    mutationFn: (id: string) => spreadsheetPersonalApi.restore(id),
    onSuccess: invalidate,
  });

  const hardDeleteMutation = useMutation({
    mutationFn: (id: string) => spreadsheetPersonalApi.hardDelete(id),
    onSuccess: invalidate,
  });

  return {
    createMutation,
    updateMutation,
    duplicateMutation,
    removeMutation,
    restoreMutation,
    hardDeleteMutation,
  };
}
