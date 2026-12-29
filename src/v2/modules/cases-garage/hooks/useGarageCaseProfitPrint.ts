import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  findGarageCaseMissingCostLines,
  GarageCasePrintKind,
  type GarageCaseDetail,
  type GarageCaseEntryDraft,
} from "@/v2/core/cases-garage";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { casesKeys } from "../api/queries/casesKeys";
import { useGarageCaseOpenParam } from "./useGarageCaseOpenParam";

const showError = (title: string) =>
  useV2ToastStore.getState().showToast({ title, variant: "destructive" });

export interface GarageCaseProfitPrintInput {
  caseId: string;
  record?: GarageCaseDetail;
  /** Bản nháp khi đang sửa. */
  draft?: GarageCaseEntryDraft;
  edit: {
    editing: boolean;
    dirty: boolean;
    saving: boolean;
    /** Bỏ trống khi không có quyền sửa hoặc chưa tải xong. */
    onStart?: () => void;
  };
  /** Lưu phiên sửa; true khi lưu xong. */
  save: () => Promise<boolean>;
  print: (kind: GarageCasePrintKind) => void;
  /** Mở từ bảng danh sách để in Lợi nhuận dự kiến (`openMode=profit`). */
  openProfit?: boolean;
}

/**
 * In của drawer phiếu. Lợi nhuận dự kiến phải có đủ giá vốn: còn thiếu thì mở modal nội bộ để nhập, lưu xong mới in
 * theo số vừa lưu. Lưu lỗi thì không in. Loại khác in thẳng.
 */
export function useGarageCaseProfitPrint({
  caseId,
  record,
  draft,
  edit,
  save,
  print,
  openProfit = false,
}: GarageCaseProfitPrintInput) {
  const { t } = useV2Translation();
  const client = useQueryClient();
  const { consumeEdit } = useGarageCaseOpenParam();
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  if (open && !edit.editing) setOpen(false);

  const queryKey = casesKeys.detailResource(caseId, "record");

  const saveAndPrint = async () => {
    if (!(await save())) return;
    setOpen(false);
    // Tải lại lỗi thì phiếu đang hiện vẫn là số cũ, không in để tránh ra bản sai.
    if (client.getQueryState(queryKey)?.isInvalidated) {
      showError(
        t(
          "v2.garageCasesPage.toast.printReloadFailed",
          "Đã lưu phiếu nhưng chưa tải lại được số mới, bấm in lại",
        ),
      );
      return;
    }
    setPending(true);
  };

  // Chờ phiên sửa đóng và phiếu trên màn hình là bản vừa tải lại rồi mới in.
  React.useEffect(() => {
    if (!pending || edit.editing) return;
    if (record !== client.getQueryData(queryKey)) return;
    setPending(false);
    print(GarageCasePrintKind.EXPECTED_PROFIT);
  }, [pending, edit.editing, record]);

  const onPrint = (kind: GarageCasePrintKind) => {
    if (kind !== GarageCasePrintKind.EXPECTED_PROFIT || !record) {
      print(kind);
      return;
    }
    const missing = findGarageCaseMissingCostLines(record, draft?.lines).length;
    if (!missing) {
      if (edit.editing && edit.dirty) void saveAndPrint();
      else print(kind);
      return;
    }
    if (!edit.editing && !edit.onStart) {
      showError(
        t("v2.garageCasesPage.toast.costMissing", {
          defaultValue:
            "Còn {{count}} hạng mục chưa có giá vốn. Cần người có quyền sửa phiếu nhập trước khi in.",
          count: missing,
        }),
      );
      return;
    }
    if (!edit.editing) edit.onStart?.();
    setOpen(true);
  };

  const canOpenProfit = Boolean(
    openProfit && record && (edit.editing || edit.onStart),
  );
  React.useEffect(() => {
    if (!canOpenProfit) return;
    consumeEdit();
    onPrint(GarageCasePrintKind.EXPECTED_PROFIT);
    // Chỉ chạy khi URL yêu cầu, không chạy lại theo mỗi lần render.
  }, [canOpenProfit]);

  return {
    onPrint,
    internalPrint: {
      open,
      saving: edit.saving,
      onClose: () => setOpen(false),
      onSaveAndPrint: () => void saveAndPrint(),
    },
  };
}
