import * as React from "react";
import { useReactToPrint } from "react-to-print";
import {
  buildGarageCaseDraftPreview,
  GarageCaseLineSet,
  GarageCasePrintKind,
  isGarageInsurancePrint,
  type GarageCaseDetail,
  type GarageCaseEntryDraft,
  type GarageCaseInvoiceLine,
} from "@/v2/core/cases-garage";
import { saveBlob } from "@/v2/core/export-jobs";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { caseInvoiceLinesApi } from "../../api/caseInvoiceLinesApi";
import { casesApi } from "../../api/casesApi";

const TITLE_PREFIX: Record<GarageCasePrintKind, string> = {
  [GarageCasePrintKind.REPAIR_QUOTE]: "BaoGiaSuaChua",
  [GarageCasePrintKind.EXPECTED_PROFIT]: "LoiNhuanDuKien",
  [GarageCasePrintKind.INSURANCE_SETTLEMENT]: "QuyetToanLenh",
  [GarageCasePrintKind.REPAIR_QUOTE_EXCEL]: "BaoGiaSuaChua",
};

/** Loại in có hai bộ dòng (thực làm, xuất hóa đơn) khi phiếu bật hạng mục hóa đơn riêng. */
const LINE_SET_KINDS = new Set<GarageCasePrintKind>([
  GarageCasePrintKind.REPAIR_QUOTE,
  GarageCasePrintKind.INSURANCE_SETTLEMENT,
  GarageCasePrintKind.REPAIR_QUOTE_EXCEL,
]);

const showError = (title: string) =>
  useV2ToastStore.getState().showToast({ title, variant: "destructive" });

/** Đang hỏi chọn bộ dòng cho một lần in hoặc xuất. */
export interface GarageCasePrintChoice {
  kind: GarageCasePrintKind;
  source: GarageCaseDetail;
}

/**
 * In báo giá của phiếu: chọn loại bản in rồi mở hộp thoại in đúng một lần mỗi lần bấm. Có bản nháp (đang tạo
 * hoặc sửa) thì in từ bản nháp, không cần lưu trước; `record` trả về là phiếu dùng để in. Loại
 * `REPAIR_QUOTE_EXCEL` không in mà tải file Excel báo giá server dựng từ phiếu đã lưu (`saved`, hoặc `target`
 * khi phiếu vừa tải chưa kịp vào state). Phiếu bật "Xuất hóa đơn theo hạng mục riêng" thì báo giá (A4 và Excel)
 * phải chọn bộ dòng trước (`choice`); in theo dịch vụ xuất hóa đơn lấy dòng từ `GET :id/invoice-lines`.
 * Quyết toán lệnh chỉ in được với phiếu xe bảo hiểm; phiếu khác báo lỗi, không in.
 */
export function useGarageCasePrint(
  saved?: GarageCaseDetail,
  draft?: GarageCaseEntryDraft,
) {
  const { t } = useV2Translation();
  const k = (key: string, fallback: string) =>
    t(`v2.garageCaseInvoiceLines.lineSet.${key}`, fallback);
  const record =
    saved && draft ? buildGarageCaseDraftPreview(saved, draft) : saved;
  const printRef = React.useRef<HTMLDivElement>(null);
  const pending = React.useRef(false);
  // Mỗi lần bấm là một yêu cầu mới (object mới) để in lại cùng loại vẫn kích hoạt effect.
  const [request, setRequest] = React.useState<{
    kind: GarageCasePrintKind;
    invoiceLines?: GarageCaseInvoiceLine[];
  } | null>(null);
  const [choice, setChoice] = React.useState<GarageCasePrintChoice | null>(
    null,
  );
  const [choosing, setChoosing] = React.useState(false);
  const kind = request?.kind ?? null;

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `${TITLE_PREFIX[kind ?? GarageCasePrintKind.REPAIR_QUOTE]}_${record?.caseCode ?? ""}${request?.invoiceLines ? "_HoaDon" : ""}`,
  });

  React.useEffect(() => {
    if (pending.current && request) {
      pending.current = false;
      handlePrint();
    }
  }, [request, handlePrint]);

  const exportExcel = React.useCallback(
    (source: GarageCaseDetail, lineSet?: GarageCaseLineSet) => {
      const suffix = lineSet === GarageCaseLineSet.INVOICE ? "_HoaDon" : "";
      return casesApi
        .exportRepairQuote(source.id, { lineSet })
        .then(({ blob, fileName }) =>
          saveBlob(
            blob,
            fileName ||
              `BaoGiaSuaChua_${source.caseCode ?? source.id}${suffix}.xlsx`,
          ),
        )
        .catch((error: unknown) =>
          showError(
            extractV2ApiError(
              error,
              t(
                "v2.garageCasePrint.menu.excelFailed",
                "Không xuất được file Excel báo giá",
              ),
            ),
          ),
        );
    },
    [t],
  );

  const printSheet = (
    next: GarageCasePrintKind,
    invoiceLines?: GarageCaseInvoiceLine[],
  ) => {
    pending.current = true;
    setRequest({ kind: next, invoiceLines });
  };
  const printSheetRef = React.useRef(printSheet);
  printSheetRef.current = printSheet;

  /** In A4 theo dịch vụ xuất hóa đơn; chưa có dòng hoặc lệch tổng phiếu thì báo lỗi, không in. */
  const printInvoiceLines = async (
    source: GarageCaseDetail,
    next: GarageCasePrintKind,
  ) => {
    const { items, summary } = await caseInvoiceLinesApi.list(source.id);
    if (items.length === 0)
      return showError(k("empty", "Phiếu chưa có dịch vụ xuất hóa đơn"));
    if (!summary.matched)
      return showError(
        k("mismatched", "Tổng dịch vụ xuất hóa đơn đang lệch tổng phiếu"),
      );
    printSheetRef.current(next, items);
  };

  const choose = async (lineSet: GarageCaseLineSet) => {
    if (!choice) return;
    const { kind: next, source } = choice;
    setChoosing(true);
    try {
      if (next === GarageCasePrintKind.REPAIR_QUOTE_EXCEL)
        await exportExcel(source, lineSet);
      else if (lineSet === GarageCaseLineSet.INVOICE)
        await printInvoiceLines(source, next);
      else printSheet(next);
    } catch (error) {
      showError(
        extractV2ApiError(
          error,
          k("loadFailed", "Không tải được dịch vụ xuất hóa đơn để in"),
        ),
      );
    } finally {
      setChoosing(false);
      setChoice(null);
    }
  };

  const print = React.useCallback(
    (next: GarageCasePrintKind, target?: GarageCaseDetail) => {
      const source = target ?? saved;
      const insuranceSource = target ?? record;
      if (
        next === GarageCasePrintKind.INSURANCE_SETTLEMENT &&
        !(insuranceSource && isGarageInsurancePrint(insuranceSource))
      ) {
        showError(
          t(
            "v2.garageCasePrint.menu.notInsurance",
            "Phiếu không phải xe bảo hiểm nên không in được Quyết toán lệnh",
          ),
        );
        return;
      }
      if (source?.separateInvoiceLines && LINE_SET_KINDS.has(next)) {
        setChoice({ kind: next, source });
        return;
      }
      if (next !== GarageCasePrintKind.REPAIR_QUOTE_EXCEL) {
        printSheetRef.current(next);
        return;
      }
      if (source?.id) void exportExcel(source);
    },
    [saved, record, exportExcel, t],
  );

  return {
    printRef,
    kind,
    print,
    record,
    /** Phiếu đang in là xe bảo hiểm: hiện mục Quyết toán lệnh. */
    insurance: Boolean(record && isGarageInsurancePrint(record)),
    /** Dòng hóa đơn của lần in hiện tại (chỉ khi chọn in theo dịch vụ xuất hóa đơn). */
    invoiceLines: request?.invoiceLines,
    lineSetChoice: {
      choice,
      loading: choosing,
      choose: (lineSet: GarageCaseLineSet) => void choose(lineSet),
      cancel: () => setChoice(null),
    },
  };
}
