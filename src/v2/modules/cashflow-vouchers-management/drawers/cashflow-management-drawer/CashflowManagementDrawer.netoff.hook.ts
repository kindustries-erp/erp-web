import * as React from "react";
import {
  toPartnerSelectionPayload,
  type PartnerSelectionDirection,
} from "@/v2/core/business-partners";
import { useNetoffDraft } from "@/v2/core/netoff";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import "../../cashflowManagement.locale";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import { useCashflowManagementMutations } from "../../api/mutations/useCashflowManagementMutations";
import { useCashflowNetoff } from "./useCashflowNetoff";

export interface CashflowDrawerNetoffInput {
  record: CashflowManagementDetail | undefined;
  canUpdate: boolean;
  canReadInvoices: boolean;
  /** Đang mở tab cấn trừ. */
  active: boolean;
}

/**
 * State của tab cấn trừ (phiếu nháp, đối tượng đang chọn), giữ ở drawer để nút nằm ở footer và
 * không mất khi đổi tab.
 */
export function useCashflowDrawerNetoff({
  record,
  canUpdate,
  canReadInvoices,
  active,
}: CashflowDrawerNetoffInput) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const { update } = useCashflowManagementMutations();
  const id = record?.id ?? "";
  const netoff = useCashflowNetoff(id, canUpdate, {
    enabled: !!record && canReadInvoices,
    active,
  });
  const source = netoff.detail.data?.source;
  const draft = useNetoffDraft({
    sourceRemaining: source?.remaining ?? 0,
    resetKey: `${id}|${record?.partnerId ?? "none"}`,
    onPreview: netoff.preview,
    onAllocate: netoff.allocate,
  });
  const direction: PartnerSelectionDirection =
    record?.voucherType === "PAYMENT" ? "IN" : "OUT";
  const [picked, setPicked] = React.useState({
    id: "",
    value: null as string | null,
    label: null as string | null,
  });
  const partner =
    picked.id === id && !record?.partnerId
      ? picked
      : { id, value: null, label: null };

  const savePartner = async () => {
    const payload = toPartnerSelectionPayload(partner.value, direction);
    // API dòng tiền chỉ nhận đối tượng đã có trong danh mục.
    if (!("partnerId" in payload)) {
      showToast({
        title: t("v2.cashflowManagement.form.partnerNotInList"),
        variant: "destructive",
      });
      return;
    }
    try {
      await update.mutateAsync({
        id,
        payload: { partnerId: payload.partnerId },
      });
      showToast({ title: t("v2.cashflowManagement.form.saved") });
    } catch (error) {
      showToast({
        title: extractV2ApiError(
          error,
          t("v2.cashflowManagement.form.saveError"),
        ),
        variant: "destructive",
      });
    }
  };

  return {
    ...netoff,
    draft,
    direction,
    partnerPick: partner,
    pickPartner: (value: string | null, label: string | null) =>
      setPicked({ id, value, label }),
    savePartner,
    savingPartner: update.isPending,
    /** Còn cấn được nên mới có nút cấn trừ. */
    open:
      canUpdate && !!source && !source.blockedReason && source.remaining > 0,
    dirty: draft.lines.length > 0 || !!partner.value,
    reset: () => {
      draft.clear();
      setPicked({ id: "", value: null, label: null });
    },
  };
}

export type CashflowDrawerNetoffState = ReturnType<
  typeof useCashflowDrawerNetoff
>;
