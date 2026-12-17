import * as React from "react";
import { useReactToPrint } from "react-to-print";
import {
  buildGarageCaseDraftPreview,
  GarageCasePrintKind,
  type GarageCaseDetail,
  type GarageCaseEntryDraft,
} from "@/v2/core/cases-garage";
import { saveBlob } from "@/v2/core/export-jobs";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { casesApi } from "../../api/casesApi";

const TITLE_PREFIX: Record<GarageCasePrintKind, string> = {
  [GarageCasePrintKind.REPAIR_QUOTE]: "BaoGiaSuaChua",
  [GarageCasePrintKind.EXPECTED_PROFIT]: "LoiNhuanDuKien",
  [GarageCasePrintKind.REPAIR_QUOTE_EXCEL]: "BaoGiaSuaChua",
};

/**
 * In báo giá của phiếu: chọn loại bản in rồi mở hộp thoại in đúng một lần mỗi lần bấm. Có bản nháp (đang tạo
 * hoặc sửa) thì in từ bản nháp, không cần lưu trước; `record` trả về là phiếu dùng để in. Loại
 * `REPAIR_QUOTE_EXCEL` không in mà tải file Excel báo giá server dựng từ phiếu đã lưu (`saved`, hoặc `target`
 * khi phiếu vừa tải chưa kịp vào state).
 */
export function useGarageCasePrint(
  saved?: GarageCaseDetail,
  draft?: GarageCaseEntryDraft,
) {
  const { t } = useV2Translation();
  const record =
    saved && draft ? buildGarageCaseDraftPreview(saved, draft) : saved;
  const printRef = React.useRef<HTMLDivElement>(null);
  const pending = React.useRef(false);
  // Mỗi lần bấm là một yêu cầu mới (object mới) để in lại cùng loại vẫn kích hoạt effect.
  const [request, setRequest] = React.useState<{
    kind: GarageCasePrintKind;
  } | null>(null);
  const kind = request?.kind ?? null;

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `${TITLE_PREFIX[kind ?? GarageCasePrintKind.REPAIR_QUOTE]}_${record?.caseCode ?? ""}`,
  });

  React.useEffect(() => {
    if (pending.current && request) {
      pending.current = false;
      handlePrint();
    }
  }, [request, handlePrint]);

  const print = React.useCallback(
    (next: GarageCasePrintKind, target?: GarageCaseDetail) => {
      if (next !== GarageCasePrintKind.REPAIR_QUOTE_EXCEL) {
        pending.current = true;
        setRequest({ kind: next });
        return;
      }
      const source = target ?? saved;
      if (!source?.id) return;
      casesApi
        .exportRepairQuote(source.id)
        .then((blob) =>
          saveBlob(blob, `BaoGiaSuaChua_${source.caseCode ?? source.id}.xlsx`),
        )
        .catch((error: unknown) =>
          useV2ToastStore.getState().showToast({
            title: extractV2ApiError(
              error,
              t(
                "v2.garageCasePrint.menu.excelFailed",
                "Không xuất được file Excel báo giá",
              ),
            ),
            variant: "destructive",
          }),
        );
    },
    [saved, t],
  );

  return { printRef, kind, print, record };
}
