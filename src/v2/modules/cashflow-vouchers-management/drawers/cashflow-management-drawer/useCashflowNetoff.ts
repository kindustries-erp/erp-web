import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { NetoffAllocationItem, NetoffLineInput } from "@/v2/core/netoff";
import { useV2DebouncedValue } from "@/v2/shared/hooks/useV2DebouncedValue";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { cashflowNetoffApi as api } from "../../api/cashflowNetoffApi";
import { invalidateCashflow } from "../../api/mutations/invalidateCashflow";
import { cashflowManagementKeys as keys } from "../../api/queries/cashflowManagementKeys";
import {
  useCashflowNetoffDetailQuery,
  useCashflowNetoffPartnerQuery,
} from "../../api/queries/useCashflowNetoffQueries";

/** Dữ liệu và thao tác cấn trừ của một dòng tiền. */
export function useCashflowNetoff(
  sourceId: string,
  canUpdate: boolean,
  /** `enabled`: được xem cấn trừ. `active`: đang mở tab cấn trừ nên mới tải gợi ý, đối tượng. */
  { enabled = true, active = true } = {},
) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const qc = useQueryClient();
  const [typed, setTyped] = React.useState({ sourceId, value: "" });
  const search = typed.sourceId === sourceId ? typed.value : "";
  const setSearch = (value: string) => setTyped({ sourceId, value });
  const term = useV2DebouncedValue(search.trim(), 300);

  const detail = useCashflowNetoffDetailQuery(sourceId, enabled);
  const partner = useCashflowNetoffPartnerQuery(sourceId, enabled && active);
  const suggestions = useQuery({
    queryKey: keys.netoffSuggestions(sourceId, term),
    queryFn: () => api.suggestions(sourceId, term),
    enabled: enabled && active && canUpdate,
  });

  const onSettled = () => invalidateCashflow(qc);
  const allocate = useMutation({ mutationFn: api.allocate, onSettled });
  const reverse = useMutation({ mutationFn: api.reverse, onSettled });

  const run = React.useCallback(
    async (action: () => Promise<unknown>, done: string) => {
      try {
        await action();
        showToast({ title: t(`v2.cashflowManagement.netoff.${done}`) });
        return true;
      } catch (error) {
        showToast({
          title: extractV2ApiError(
            error,
            t("v2.cashflowManagement.netoff.error"),
          ),
          variant: "destructive",
        });
        return false;
      }
    },
    [showToast, t],
  );

  return {
    detail,
    partner: partner.data,
    candidates: suggestions.data ?? [],
    loadingCandidates: suggestions.isFetching,
    search,
    setSearch,
    busy: allocate.isPending || reverse.isPending,
    preview: (lines: NetoffLineInput[]) => api.preview({ sourceId, lines }),
    allocate: (lines: NetoffLineInput[]) =>
      run(() => allocate.mutateAsync({ sourceId, lines }), "allocated"),
    changeAmount: (item: NetoffAllocationItem, amount: number) =>
      run(
        () =>
          allocate.mutateAsync({
            sourceId,
            lines: [{ targetId: item.targetId, amount }],
            reversalIds: [item.id],
          }),
        "allocated",
      ),
    reverse: (id: string) =>
      void run(() => reverse.mutateAsync(id), "reversed"),
  };
}
