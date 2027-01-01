import * as React from "react";
import {
  SpreadsheetDownloadKind,
  SpreadsheetDownloadMenu,
} from "@/v2/core/spreadsheet-core";
import { garageReconWorkbookApi } from "../../api/garageReconWorkbookApi";
import {
  buildGarageReconWorkbook,
  type GarageReconWorkbookSource,
} from "../../domain/garageReconWorkbook.rule";

export interface GarageReconDownloadProps {
  title: string;
  activeKey: string;
  activeLabel: string;
  rowCount: number;
  columnCount: number;
  getSheets: () => GarageReconWorkbookSource[];
  k: (key: string, vars?: Record<string, unknown>) => string;
}

/** Tải phần đang hiện của trang đối soát; chỉ bản PDF có dòng tổng. */
export const GarageReconDownload: React.FC<GarageReconDownloadProps> = ({
  title,
  activeKey,
  activeLabel,
  rowCount,
  columnCount,
  getSheets,
  k,
}) => (
  <SpreadsheetDownloadMenu
    size="sm"
    title={title}
    activeSheetName={activeLabel}
    note={k("page.downloadNote", {
      sheet: activeLabel,
      rows: rowCount.toLocaleString("vi-VN"),
      columns: columnCount,
    })}
    getSource={(kind) => ({
      sheets: buildGarageReconWorkbook(
        getSheets(),
        kind === SpreadsheetDownloadKind.PDF,
      ),
      activeSheetId: `recon-${activeKey}`,
    })}
    exportExcel={garageReconWorkbookApi.exportExcel}
  />
);
GarageReconDownload.displayName = "GarageReconDownload";
