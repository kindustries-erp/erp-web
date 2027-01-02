import * as React from "react";
import {
  useReconciliationDraft,
  type ReconciliationTranslate,
  type SheetGridEdit,
} from "@/v2/core/reconciliation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { financeReconWebApi } from "../../api/financeReconWebApi";
import {
  isFinanceFillSheet,
  type FinanceReconRecord,
  type FinanceReconSuggestion,
  type FinanceReconUiState,
  type FinanceReconView,
  type SetFinanceReconUi,
} from "../../domain/financeRecon.type";
import {
  acceptFinanceSuggestions,
  countFinanceFills,
} from "../../domain/financeReconDraft.rule";
import {
  buildFinanceRecon,
  indexFinanceRecon,
} from "../../domain/financeReconModel.rule";
import {
  financeLinkTarget,
  financeRowId,
} from "../../domain/financeReconSheet.rule";
import { useFinanceReconCatalog } from "../../hooks/useFinanceReconCatalog";
import { createFinanceReconCells } from "./financeReconCells";
import { applyFinanceEdits } from "./financeReconEdits";
import { useFinanceReconRowTools } from "./useFinanceReconRowTools";
import { useFinanceReconSheetView } from "./useFinanceReconSheetView";

/** Hàng đầu của chứng từ: nơi ghi "đang thêm một cặp nữa". */
const mainRowId = ({ sheet, sourceId, invoiceId }: FinanceReconRecord) =>
  financeRowId(sheet, (sheet === "statement" ? sourceId : invoiceId)!);

export interface FinanceReconAccess {
  canUpdate: boolean;
  /** Sửa được hóa đơn: điền mục đích, ghi chú hóa đơn. */
  canUpdateInvoices: boolean;
}

/** Ghép số máy chủ với nháp, tính lại hai sheet và chuẩn bị các thao tác. */
export function useFinanceReconWorkspace(
  view: FinanceReconView,
  uiState: FinanceReconUiState,
  setUi: SetFinanceReconUi,
  { canUpdate, canUpdateInvoices }: FinanceReconAccess,
  k: ReconciliationTranslate,
) {
  const { isMobile } = useViewport();
  const showToast = useV2ToastStore((s) => s.showToast);
  const draft = useReconciliationDraft(view, financeReconWebApi.saveDraft);
  const [extra, setExtra] = React.useState<ReadonlySet<string>>(new Set());
  const catalog = useFinanceReconCatalog();
  const index = React.useMemo(
    () => indexFinanceRecon(view, catalog),
    [view, catalog],
  );
  const model = React.useMemo(
    () => buildFinanceRecon(view, index, draft.draft),
    [view, index, draft.draft],
  );
  const sheet = useFinanceReconSheetView({
    model,
    draft: draft.draft,
    extra,
    ui: uiState,
    setUi,
    k,
  });
  const { sheetView, ui } = sheet;
  const records = React.useMemo(
    () => new Map(sheet.records.map((r) => [r.id, r])),
    [sheet.records],
  );
  const canFill = canUpdate && !isMobile;
  const onFillSheet = isFinanceFillSheet(ui.sheet);
  const cells = createFinanceReconCells({
    model,
    records,
    canFill,
    canFillInvoice: canUpdateInvoices,
    k,
  });
  const addPair = (record: FinanceReconRecord) => {
    const id = mainRowId(record);
    setExtra((current) => new Set([...current, id]));
    sheetView.keepRows([id, `${id}:+`]);
  };
  const rowTools = useFinanceReconRowTools({
    model,
    records,
    draft,
    enabled: canFill && onFillSheet,
    onAddPair: addPair,
    describeCell: cells.describeCell,
    k,
  });

  const warn = (title: string) => showToast({ title, variant: "destructive" });
  const edit = (edits: SheetGridEdit[], skipped: number) => {
    const result = applyFinanceEdits(model, draft.draft, records, edits, k);
    draft.change(() => result.draft);
    const touched = edits.flatMap((e) => records.get(e.rowId) ?? []);
    if (touched.length) {
      const mains = touched.map(mainRowId);
      sheetView.keepRows([...mains, ...touched.map((r) => r.id)]);
      // Hàng trống đã điền xong thì thôi giữ chỗ.
      const used = new Set(
        touched.filter((r) => !r.pair && !r.first).map(mainRowId),
      );
      if (used.size) {
        setExtra((now) => new Set([...now].filter((id) => !used.has(id))));
      }
    }
    for (const problem of result.problems) warn(problem);
    if (skipped) warn(k("page.cellsSkipped", { count: skipped }));
  };

  const accept = (suggestions: FinanceReconSuggestion[]) => {
    const result = acceptFinanceSuggestions(draft.draft, model, suggestions);
    draft.change(() => result.draft);
    sheetView.keepRows(
      suggestions.flatMap((s) => [
        financeRowId("statement", s.sourceId),
        financeRowId("invoice", s.invoiceId),
      ]),
    );
    return result.accepted;
  };
  // Chỉ nhận ở các hàng đang hiện, để không điền vào dòng ngoài kỳ hoặc đang bị lọc mà người dùng không thấy.
  const strong = sheetView.rows.flatMap((r) =>
    r.suggestion?.strong ? [r.suggestion] : [],
  );

  return {
    model,
    draft,
    ui,
    isMobile,
    sheetView,
    editedRowIds: sheet.editedRowIds,
    filled: countFinanceFills(draft.draft),
    ...cells,
    ...rowTools,
    edit,
    acceptSuggestion: (rowId: string) => {
      const suggestion = records.get(rowId)?.suggestion;
      if (suggestion && !accept([suggestion])) warn(k("page.documentFull"));
    },
    /** Nút + trong ô chứng từ; hết tiền thì nói cách làm thay vì im lặng. */
    addNext: (rowId: string, key: string) => {
      const record = records.get(rowId);
      const add = cells.describeCell(rowId, key)?.add;
      if (!record || !add) return;
      if (add.disabled) warn(add.label);
      else addPair(record);
    },
    /** Có: số gợi ý chắc nhận được một lượt. */
    strongCount: canFill && onFillSheet ? strong.length : 0,
    acceptStrong: () =>
      showToast({
        title: k("page.accepted", { count: accept(strong) }),
        variant: "success",
      }),
    openLink: (rowId: string, column: string) => {
      const record = records.get(rowId);
      if (!record) return;
      if (record.pair?.garage) {
        const { caseId } = record.pair.garage;
        window.open(
          `/garage-reconciliation?caseId=${caseId}`,
          "_blank",
          "noopener",
        );
        return;
      }
      const target = financeLinkTarget(record, column);
      if (target) sheetView.goTo(target.sheet, target.rowId);
    },
  };
}
