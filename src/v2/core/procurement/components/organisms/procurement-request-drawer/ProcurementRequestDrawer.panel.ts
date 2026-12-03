import type * as React from "react";
import type { ProcurementRequestPanelContext } from "../../../procurement.drawer.type";
import type { useProcurementRequestDrawer } from "./ProcurementRequestDrawer.hook";

type DrawerState = ReturnType<typeof useProcurementRequestDrawer>;

/** Dựng ngữ cảnh cho khối phụ của module ở cột phải drawer đề nghị. */
export function buildRequestPanelContext(
  documentId: string | null,
  state: DrawerState,
  afterSaveRef: React.MutableRefObject<((id: string) => void) | null>,
): ProcurementRequestPanelContext {
  return {
    documentId,
    creating: state.creating,
    linesEditable: !state.linesViewing,
    status: state.status,
    lines: state.form.lines,
    setLines: (lines) => state.setField("lines", lines),
    registerAfterSave: (fn) => {
      afterSaveRef.current = fn;
    },
  };
}
