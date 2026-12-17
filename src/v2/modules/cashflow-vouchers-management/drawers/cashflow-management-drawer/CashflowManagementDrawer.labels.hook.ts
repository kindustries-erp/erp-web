import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import "../../cashflowManagement.locale";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import { useCashflowManagementMutations } from "../../api/mutations/useCashflowManagementMutations";
import {
  applyCashflowLabelPatch,
  toCashflowLabelDraft,
  toCashflowLabelPayload,
  type CashflowLabelDraft,
} from "./CashflowManagementDrawer.form.hook";

interface Session {
  id: string;
  initial: CashflowLabelDraft;
  draft: CashflowLabelDraft;
}

/**
 * Phiên sửa nhãn quản trị. State nằm ở drawer để Lưu / Hủy ở footer và không mất khi đổi tab;
 * chuyển sang dòng khác thì tự về chế độ xem.
 */
export function useCashflowDrawerLabels(recordId: string | null) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const { update } = useCashflowManagementMutations();
  const [session, setSession] = React.useState<Session | null>(null);
  const active = recordId && session?.id === recordId ? session : null;
  const payload = active
    ? toCashflowLabelPayload(active.initial, active.draft)
    : {};
  const dirty = payload === null || Object.keys(payload).length > 0;
  const f = (key: string) => t(`v2.cashflowManagement.form.${key}`);

  const stop = React.useCallback(() => setSession(null), []);
  const start = (record: CashflowManagementDetail) => {
    const initial = toCashflowLabelDraft(record);
    setSession({ id: record.id, initial, draft: initial });
  };
  const change = React.useCallback((patch: Partial<CashflowLabelDraft>) => {
    setSession(
      (current) =>
        current && {
          ...current,
          draft: applyCashflowLabelPatch(current.draft, patch),
        },
    );
  }, []);

  const save = async () => {
    if (!active) return;
    if (!payload) {
      showToast({ title: f("partnerNotInList"), variant: "destructive" });
      return;
    }
    try {
      await update.mutateAsync({ id: active.id, payload });
      showToast({ title: f("saved") });
      // Lưu xong muộn thì không đóng phiên sửa của dòng khác vừa mở.
      setSession((current) => (current?.id === active.id ? null : current));
    } catch (error) {
      showToast({
        title: extractV2ApiError(error, f("saveError")),
        variant: "destructive",
      });
    }
  };

  return {
    editing: !!active,
    draft: active?.draft ?? null,
    dirty,
    saving: update.isPending,
    start,
    stop,
    change,
    save,
  };
}

export type CashflowDrawerLabels = ReturnType<typeof useCashflowDrawerLabels>;
