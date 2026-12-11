import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { GarageCaseConfigPayload } from "@/v2/core/cases-garage";
import { casesApi } from "../casesApi";
import { casesDashboardKeys } from "./casesDashboardKeys";
import { casesKeys } from "./casesKeys";

interface ConfigVariables {
  id: string;
  payload: GarageCaseConfigPayload;
}

/**
 * Lưu cấu hình ERP của phiếu (phân loại, hai cờ loại trừ).
 * Không cập nhật lạc quan: backend có thể bỏ qua giá trị (phiếu OJ) và tính lại số.
 */
export function useCaseConfigMutation(options: {
  onSuccess?: () => void;
  onError?: (error: unknown) => void;
}) {
  const client = useQueryClient();
  const [savingIds, setSavingIds] = React.useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const toggle = (id: string, saving: boolean) =>
    setSavingIds((prev) => {
      const next = new Set(prev);
      if (saving) next.add(id);
      else next.delete(id);
      return next;
    });

  const { mutate } = useMutation({
    mutationFn: ({ id, payload }: ConfigVariables) =>
      casesApi.updateConfig(id, payload),
    onMutate: ({ id }) => toggle(id, true),
    onSuccess: () => options.onSuccess?.(),
    onError: (error) => options.onError?.(error),
    onSettled: async (_data, _error, { id }) => {
      await Promise.all([
        client.invalidateQueries({ queryKey: casesKeys.all }),
        client.invalidateQueries({ queryKey: casesDashboardKeys.all }),
      ]);
      toggle(id, false);
    },
  });

  const isSaving = React.useCallback(
    (id: string) => savingIds.has(id),
    [savingIds],
  );

  return { save: mutate, isSaving };
}
