import * as React from "react";
import {
  useReconciliationDraft,
  type ReconciliationTranslate,
  type SheetGridEdit,
} from "@/v2/core/reconciliation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { garageReconWebApi } from "../../api/reconciliationGarageApi";
import type {
  GarageReconLinkKey,
  GarageReconUiState,
  GarageReconWebView,
  SetGarageReconUi,
} from "../../domain/garageReconWeb.type";
import { computeGarageRecon } from "../../domain/garageReconWebCalc.rule";
import {
  addDraftRow,
  countFilledRows,
  isEmptyDraftRow,
  removeDraftRow,
  setDraftCell,
} from "../../domain/garageReconWebDraft.rule";
import { linkTarget } from "../../domain/garageReconWebSheet.rule";
import { createGarageReconCells } from "./garageReconCells";
import { sheetTitle } from "./garageReconTitle";
import { useGarageReconRowTools } from "./useGarageReconRowTools";
import { useGarageReconSheetView } from "./useGarageReconSheetView";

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
  canRelink: Record<GarageReconLinkKey, boolean>,
  k: ReconciliationTranslate,
) {
  const { isMobile } = useViewport();
  const showToast = useV2ToastStore((s) => s.showToast);
  const draft = useReconciliationDraft(view, garageReconWebApi.saveDraft);
  const [removing, setRemoving] = React.useState<string | null>(null);
  const canFill = canUpdate && !isMobile;
  const computed = React.useMemo(
    () => computeGarageRecon(view, draft.draft),
    [view, draft.draft],
  );
  const { sheetView, editedRowIds } = useGarageReconSheetView({
    view,
    computed,
    draft: draft.draft,
    ui,
    setUi,
    k,
  });
  const key = sheetView.sheet;
  const records = computed[key] ?? [];
  const cells = createGarageReconCells({
    view,
    computed,
    sheet: key,
    draft: draft.draft,
    canFill,
    canRelink,
    k,
  });
  const rowTools = useGarageReconRowTools({
    computed,
    draft,
    enabled: canFill && key === "work",
    describeCell: cells.describeCell,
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
    if (edits.length) sheetView.keepRows(edits.map((e) => e.rowId));
    if (skipped) {
      showToast({
        title: k("page.cellsSkipped", { count: skipped }),
        variant: "destructive",
      });
    }
  };

  return {
    draft,
    ...sheetTitle(view, k),
    canFill,
    isMobile,
    sheetView,
    editedRowIds,
    filled: countFilledRows(draft.draft),
    ...cells,
    ...rowTools,
    edit,
    openLink: (rowId: string, column: string) => {
      const value = records.find((r) => r.id === rowId)?.cells[column];
      const target = linkTarget(computed, column, String(value ?? ""));
      if (target) sheetView.goTo(target.sheet, target.rowId);
    },
    addRow: () => {
      const id = newRowKey();
      // Đối soát riêng một phiếu thì hàng thêm chắc chắn thuộc phiếu đó.
      const info = computed.info ?? [];
      const caseCode =
        info.length === 1 ? String(info[0].cells.caseCode ?? "") : "";
      draft.change((current) => addDraftRow(current, id, { caseCode }));
      sheetView.keepRows([`new:${id}`]);
      setUi({ sheet: "work", highlight: `new:${id}` });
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
