import * as React from "react";
import { useMutation } from "@tanstack/react-query";
import { Table2 } from "lucide-react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { SpreadsheetToolbarButton } from "@/v2/core/spreadsheet-core";
import { V2ConfirmModal } from "@/v2/shared/components";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { reconciliationWorkbookApi } from "../../../api/reconciliationWorkbookApi";
import { tooLongSheets } from "../../../domain/rules/reconciliationWorkbook.rule";
import type { ReconciliationFormulaSource } from "../../../domain/types/reconciliationFormula.types";
import { useReconciliationFormulas } from "../../../hooks/useReconciliationFormulas";

export interface ReconciliationWorkbookButtonProps {
  /** Tên bảng tính, chưa kèm giờ tạo. */
  title: string;
  /** Sheet đang mở, để bảng tính mở đúng sheet đó. */
  activeKey: string;
  getSheets: () => ReconciliationFormulaSource[];
  k: (key: string, vars?: Record<string, unknown>) => string;
}

/** Chép số liệu kèm công thức sang một Bảng tính cá nhân mới rồi mở ở tab khác. */
export const ReconciliationWorkbookButton: React.FC<
  ReconciliationWorkbookButtonProps
> = ({ title, activeKey, getSheets, k }) => {
  const showToast = useV2ToastStore((s) => s.showToast);
  const buildSheets = useReconciliationFormulas(k);
  // Đang đăng nhập hộ thì không vào được Bảng tính cá nhân.
  const impersonating = useAuthStore((s) => Boolean(s.impersonation?.active));
  const [asking, setAsking] = React.useState(false);
  const create = useMutation({
    mutationFn: async (sources: ReconciliationFormulaSource[]) =>
      reconciliationWorkbookApi.create({
        title: `${title} (${new Date().toLocaleString("vi-VN", {
          dateStyle: "short",
          timeStyle: "short",
        })})`,
        activeSheetId: `recon-${activeKey}`,
        sheets: buildSheets(sources),
      }),
    onSuccess: ({ id }) => {
      setAsking(false);
      const opened = window.open(
        `/spreadsheet-personal?id=${encodeURIComponent(id)}`,
        "_blank",
      );
      showToast({
        title: k(opened ? "page.workbookOpened" : "page.workbookBlocked"),
        variant: "success",
      });
    },
    onError: (error) =>
      showToast({
        title: extractV2ApiError(error, k("page.workbookError")),
        variant: "destructive",
      }),
  });
  if (impersonating) return null;

  const confirm = () => {
    const sources = getSheets();
    const tooLong = tooLongSheets(sources);
    if (tooLong.length) {
      setAsking(false);
      showToast({
        title: k("page.workbookTooLong", { sheets: tooLong.join(", ") }),
        variant: "destructive",
      });
      return;
    }
    create.mutate(sources);
  };

  return (
    <>
      <SpreadsheetToolbarButton
        label={k("page.workbook")}
        icon={<Table2 className="h-3.5 w-3.5" />}
        onClick={() => setAsking(true)}
      />
      <V2ConfirmModal
        open={asking}
        title={k("page.workbookTitle")}
        message={k("page.workbookMessage")}
        confirmLabel={k("page.workbookConfirm")}
        isLoading={create.isPending}
        onConfirm={confirm}
        onCancel={() => setAsking(false)}
      />
    </>
  );
};
ReconciliationWorkbookButton.displayName = "ReconciliationWorkbookButton";
