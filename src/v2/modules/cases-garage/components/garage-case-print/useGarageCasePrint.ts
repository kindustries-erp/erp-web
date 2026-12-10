import * as React from "react";
import { useReactToPrint } from "react-to-print";
import {
  buildGarageCaseDraftPreview,
  GarageCasePrintKind,
  type GarageCaseDetail,
  type GarageCaseEntryDraft,
} from "@/v2/core/cases-garage";

const TITLE_PREFIX: Record<GarageCasePrintKind, string> = {
  [GarageCasePrintKind.REPAIR_QUOTE]: "BaoGiaSuaChua",
  [GarageCasePrintKind.EXPECTED_PROFIT]: "LoiNhuanDuKien",
};

/**
 * In báo giá của phiếu: chọn loại bản in rồi mở hộp thoại in đúng một lần mỗi lần bấm. Có bản nháp (đang tạo
 * hoặc sửa) thì in từ bản nháp, không cần lưu trước; `record` trả về là phiếu dùng để in.
 */
export function useGarageCasePrint(
  saved?: GarageCaseDetail,
  draft?: GarageCaseEntryDraft,
) {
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

  const print = React.useCallback((next: GarageCasePrintKind) => {
    pending.current = true;
    setRequest({ kind: next });
  }, []);

  return { printRef, kind, print, record };
}
