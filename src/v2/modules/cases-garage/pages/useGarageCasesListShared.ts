import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useCaseConfigMutation } from "../api/queries/useCaseConfigMutation";
import { useGarageCaseRowPrint } from "../hooks/useGarageCaseRowPrint";
import { MAX_COMPARE_CASES } from "./garageCasesTab.actions";
import {
  useGarageCasesBulkVoucher,
  type GarageCasesBulkVoucher,
} from "./useGarageCasesBulkVoucher";

const toast = (title: string, variant: "success" | "destructive") =>
  useV2ToastStore.getState().showToast({ title, variant });

/**
 * Phần dùng chung của các tab danh sách phiếu (Phiếu dịch vụ, Phiếu dịch vụ OJ): in A4, so sánh,
 * thu chi hàng loạt và lưu cấu hình dòng. Trang gắn một bộ overlay cho mọi tab.
 */
export interface GarageCasesListShared {
  rowPrinter: ReturnType<typeof useGarageCaseRowPrint>["printer"];
  printRow: ReturnType<typeof useGarageCaseRowPrint>["printRow"];
  /** Danh sách ID phiếu đang mở trong drawer so sánh 3 cột (null khi đóng). */
  compareIds: string[] | null;
  openCompare: (ids: string[]) => void;
  closeCompare: () => void;
  /** Tạo phiếu thu/chi từ các phiếu đang chọn (drawer thu chi do trang gắn). */
  bulkVoucher: GarageCasesBulkVoucher;
  saveConfig: ReturnType<typeof useCaseConfigMutation>["save"];
  isSavingConfig: (id: string) => boolean;
  onListError: (error: unknown) => void;
}

export function useGarageCasesListShared(): GarageCasesListShared {
  const { t } = useV2Translation();
  const [compareIds, setCompareIds] = React.useState<string[] | null>(null);
  const openCompare = React.useCallback(
    (ids: string[]) => setCompareIds(ids.slice(0, MAX_COMPARE_CASES)),
    [],
  );
  const closeCompare = React.useCallback(() => setCompareIds(null), []);
  const { printer: rowPrinter, printRow } = useGarageCaseRowPrint();
  const bulkVoucher = useGarageCasesBulkVoucher();

  const { save, isSaving } = useCaseConfigMutation({
    onSuccess: () =>
      toast(
        t("v2.garageCasesPage.toast.configSaved", "Đã lưu cấu hình phiếu"),
        "success",
      ),
    onError: (error) =>
      toast(
        extractV2ApiError(
          error,
          t(
            "v2.garageCasesPage.toast.configFailed",
            "Không lưu được cấu hình phiếu",
          ),
        ),
        "destructive",
      ),
  });

  const onListError = React.useCallback(
    (error: unknown) =>
      toast(
        extractV2ApiError(
          error,
          t(
            "v2.garageCasesPage.toast.loadFailed",
            "Không tải được danh sách phiếu",
          ),
        ),
        "destructive",
      ),
    [t],
  );

  return {
    rowPrinter,
    printRow,
    compareIds,
    openCompare,
    closeCompare,
    bulkVoucher,
    saveConfig: save,
    isSavingConfig: isSaving,
    onListError,
  };
}
