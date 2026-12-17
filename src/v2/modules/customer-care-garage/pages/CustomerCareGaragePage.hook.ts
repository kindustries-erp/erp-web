import * as React from "react";
import {
  buildCareFeedbackColumns,
  buildCareMessageColumns,
  buildCareOptOutColumns,
  careKey,
  type CareFeedbackRow,
  type CareMessageRow,
  type CareOptOutRow,
} from "@/v2/core/customer-care-garage";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { V2ErpAction } from "@/v2/shared/types";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { customerCareGarageConfig } from "../customerCareGarage.config";

const openCaseInNewTab = (caseId: string) =>
  window.open(customerCareGarageConfig.caseUrl(caseId), "_blank", "noopener");

/**
 * Trạng thái trang Chăm sóc khách: cột bảng, modal xử lý đánh giá, modal cờ không nhận tin.
 * `?open=<feedbackId>` (từ thông báo) mở modal xử lý khi đánh giá đó có trong trang đang xem.
 */
export function useCustomerCareGaragePage() {
  const { t } = useV2Translation();
  const canUpdate = useV2HasPermission({
    collection: customerCareGarageConfig.permissionCollection,
    action: V2ErpAction.UPDATE,
  });
  const canCreate = useV2HasPermission({
    collection: customerCareGarageConfig.permissionCollection,
    action: V2ErpAction.CREATE,
  });
  const canDelete = useV2HasPermission({
    collection: customerCareGarageConfig.permissionCollection,
    action: V2ErpAction.DELETE,
  });
  const openParam = useV2SearchParams().get("open");
  const [handling, setHandling] = React.useState<CareFeedbackRow | null>(null);
  const [revokeTarget, setRevokeTarget] = React.useState<CareOptOutRow | null>(
    null,
  );
  const [sendNowTarget, setSendNowTarget] =
    React.useState<CareMessageRow | null>(null);
  const [createOptOut, setCreateOptOut] = React.useState(false);
  const [optOutView, setOptOutView] = React.useState<"active" | "all">(
    "active",
  );
  const openedRef = React.useRef<string | null>(null);

  const onListError = React.useCallback(
    (error: unknown) => {
      const title = t(careKey("toast.listError"), "Không tải được danh sách");
      useV2ToastStore.getState().showToast({
        variant: "destructive",
        title,
        description: extractV2ApiError(error, title),
      });
    },
    [t],
  );

  /** Gọi trong `useData` của tab đánh giá: mở modal cho đánh giá trong `?open=` một lần. */
  const openFromUrl = React.useCallback(
    (items: CareFeedbackRow[]) => {
      if (!openParam || openedRef.current === openParam) return;
      const row = items.find((f) => f.id === openParam);
      if (!row) return;
      openedRef.current = openParam;
      if (canUpdate) setHandling(row);
    },
    [openParam, canUpdate],
  );

  const columns = React.useMemo(
    () => ({
      messages: buildCareMessageColumns(t, openCaseInNewTab),
      feedbacks: buildCareFeedbackColumns(t, openCaseInNewTab),
      optOuts: buildCareOptOutColumns(t),
    }),
    [t],
  );

  return {
    t,
    canUpdate,
    canCreate,
    canDelete,
    columns,
    onListError,
    openFromUrl,
    openCase: openCaseInNewTab,
    handling,
    setHandling,
    revokeTarget,
    setRevokeTarget,
    createOptOut,
    setCreateOptOut,
    sendNowTarget,
    setSendNowTarget,
    optOutView,
    setOptOutView,
  };
}

export type CustomerCareGaragePageState = ReturnType<
  typeof useCustomerCareGaragePage
>;
