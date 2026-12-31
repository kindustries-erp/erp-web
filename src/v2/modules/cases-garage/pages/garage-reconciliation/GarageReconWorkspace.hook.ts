import * as React from "react";
import {
  EMPTY_SHEET_VIEW,
  type SheetGridColumn,
  type SheetGridEdit,
} from "@/v2/core/reconciliation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import type {
  GarageReconSheetKey,
  GarageReconWebSheet,
  GarageReconWebView,
} from "../../domain/garageReconWeb.type";
import { computeGarageRecon } from "../../domain/garageReconWebCalc.rule";
import {
  addDraftRow,
  countFilledRows,
  isEmptyDraftRow,
  removeDraftRow,
  setDraftCell,
} from "../../domain/garageReconWebDraft.rule";
import {
  linkTarget,
  sheetTotals,
  shownRecords,
  toGridColumns,
  visibleSheets,
} from "../../domain/garageReconWebSheet.rule";
import { useGarageReconDraft } from "../../hooks/useGarageReconDraft";
import type {
  GarageReconUiState,
  SetGarageReconUi,
} from "../../domain/garageReconUi.type";
import { createGarageReconCells } from "./garageReconCells";

const WIDE_SCREEN = 1200;
type Translate = (key: string, vars?: Record<string, unknown>) => string;

// Trang chạy qua http nội bộ thì trình duyệt không có `randomUUID`.
const newRowKey = () =>
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

/** Ghép số máy chủ với nháp, tính lại và chuẩn bị sheet đang xem. */
export function useGarageReconWorkspace(
  view: GarageReconWebView,
  ui: GarageReconUiState,
  setUi: SetGarageReconUi,
  canUpdate: boolean,
  k: Translate,
) {
  const { width, isMobile } = useViewport();
  const showToast = useV2ToastStore((s) => s.showToast);
  const draft = useGarageReconDraft(view);
  const [removing, setRemoving] = React.useState<string | null>(null);
  const canFill = canUpdate && !isMobile;
  const computed = React.useMemo(
    () => computeGarageRecon(view, draft.draft),
    [view, draft.draft],
  );
  const sheets = visibleSheets(view);
  const sheet = sheets.find((s) => s.key === ui.sheet) ?? sheets[0];
  const { key } = sheet;
  const columnsOf = (target: GarageReconWebSheet) =>
    toGridColumns(target.key, target.columns, width >= WIDE_SCREEN, (c) =>
      c.key === "upload" ? k("page.uploadColumn") : c.header,
    );
  const columns = columnsOf(sheet);
  const gridView = ui.views[key] ?? EMPTY_SHEET_VIEW;
  const drafts = new Set(draft.draft.map((d) => d.id));
  const records = computed[key] ?? [];
  const rowsOf = (target: GarageReconSheetKey, cols: SheetGridColumn[]) =>
    shownRecords(target, computed[target] ?? [], cols, ui, (id) =>
      drafts.has(id),
    );
  const rows = rowsOf(key, columns);
  const cells = createGarageReconCells({
    view,
    computed,
    sheet: key,
    draft: draft.draft,
    canFill,
    k,
  });

  const edit = (edits: SheetGridEdit[], skipped: number) => {
    const byId = new Map(computed.work?.map((r) => [r.id, r]));
    draft.change((current) =>
      edits.reduce((next, e) => {
        const record = byId.get(e.rowId);
        return record ? setDraftCell(next, record, e.key, e.value) : next;
      }, current),
    );
    if (skipped) {
      showToast({
        title: k("page.cellsSkipped", { count: skipped }),
        variant: "destructive",
      });
    }
  };
  const showWork = (highlight: string | null) =>
    setUi({
      sheet: "work",
      query: "",
      verdict: "all",
      views: { ...ui.views, work: EMPTY_SHEET_VIEW },
      highlight,
    });

  return {
    draft,
    canFill,
    isMobile,
    sheets,
    sheet: key,
    columns,
    rows,
    gridView,
    totals: sheetTotals(key, rows, columns, {
      in: k("page.totalIn"),
      out: k("page.totalOut"),
      all: k("page.total"),
    }),
    filled: countFilledRows(draft.draft),
    ...cells,
    edit,
    /** Mọi sheet đúng như đang lọc, kèm ô đã điền, để chép sang bảng tính. */
    workbookSheets: () =>
      sheets.map((s) => {
        const cols = columnsOf(s);
        return {
          key: s.key,
          label: s.label,
          columns: cols,
          rows: rowsOf(s.key, cols),
        };
      }),
    openLink: (rowId: string, column: string) => {
      const value = records.find((r) => r.id === rowId)?.cells[column];
      const target = linkTarget(computed, column, String(value ?? ""));
      if (!target) return;
      if (target.sheet === "work") showWork(target.rowId);
      else {
        setUi({
          sheet: target.sheet,
          query: "",
          views: { ...ui.views, [target.sheet]: EMPTY_SHEET_VIEW },
          highlight: target.rowId,
        });
      }
    },
    addRow: () => {
      const id = newRowKey();
      // Đối soát riêng một phiếu thì hàng thêm chắc chắn thuộc phiếu đó.
      const info = computed.info ?? [];
      const caseCode =
        info.length === 1 ? String(info[0].cells.caseCode ?? "") : "";
      draft.change((current) => addDraftRow(current, id, { caseCode }));
      showWork(`new:${id}`);
    },
    removing,
    askRemove: (id: string) => {
      const row = draft.draft.find((d) => d.id === id);
      if (row && isEmptyDraftRow(row)) {
        draft.change((current) => removeDraftRow(current, id));
      } else setRemoving(id);
    },
    cancelRemove: () => setRemoving(null),
    confirmRemove: () => {
      draft.change((current) => removeDraftRow(current, removing!));
      setRemoving(null);
    },
  };
}
