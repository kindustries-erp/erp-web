import * as React from "react";
import {
  SpreadsheetDownloadKind,
  SpreadsheetDownloadMenu,
} from "@/v2/core/spreadsheet-core";
import { reconciliationWorkbookApi } from "../../../api/reconciliationWorkbookApi";
import {
  buildReconciliationWorkbook,
  type ReconciliationWorkbookSource,
} from "../../../domain/rules/reconciliationWorkbook.rule";
import type { ReconciliationFormulaSource } from "../../../domain/types/reconciliationFormula.types";
import { useReconciliationFormulas } from "../../../hooks/useReconciliationFormulas";

export interface ReconciliationDownloadProps {
  title: string;
  activeKey: string;
  activeLabel: string;
  rowCount: number;
  columnCount: number;
  /** Phần đang hiện, cho CSV và PDF. */
  getSheets: () => ReconciliationWorkbookSource[];
  /** Đủ hàng kèm công thức, cho Excel. */
  getFormulaSheets: () => ReconciliationFormulaSource[];
  k: (key: string, vars?: Record<string, unknown>) => string;
}

/** Excel: đủ hàng kèm công thức, hàng đang lọc thì ẩn. CSV và PDF: số của phần đang hiện. */
export const ReconciliationDownload: React.FC<ReconciliationDownloadProps> = ({
  title,
  activeKey,
  activeLabel,
  rowCount,
  columnCount,
  getSheets,
  getFormulaSheets,
  k,
}) => {
  const buildSheets = useReconciliationFormulas(k);
  return (
    <SpreadsheetDownloadMenu
      iconOnly
      title={title}
      activeSheetName={activeLabel}
      note={k("page.downloadNote", {
        sheet: activeLabel,
        rows: rowCount.toLocaleString("vi-VN"),
        columns: columnCount,
      })}
      getSource={(kind) => ({
        sheets:
          kind === SpreadsheetDownloadKind.EXCEL
            ? buildSheets(getFormulaSheets())
            : buildReconciliationWorkbook(
                getSheets(),
                kind === SpreadsheetDownloadKind.PDF,
              ),
        activeSheetId: `recon-${activeKey}`,
      })}
      exportExcel={reconciliationWorkbookApi.exportExcel}
    />
  );
};
ReconciliationDownload.displayName = "ReconciliationDownload";
