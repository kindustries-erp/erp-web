import * as React from "react";
import { evaluateWorkbook, downloadWorkbookFallback } from "../../../model";
import { hideFilteredRows } from "../../../hooks/spreadsheetState.helper";
import {
  buildSheetCsv,
  buildSheetsPdf,
  buildSheetView,
  CsvSeparator,
  PdfOrientation,
  safeFileName,
  saveBlob,
} from "../../../utils/export";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import {
  SpreadsheetDownloadKind as Kind,
  SpreadsheetDownloadScope as Scope,
  type SpreadsheetDownloadMenuProps,
} from "./SpreadsheetDownloadMenu.type";

/** Trạng thái hộp chọn và việc tạo từng loại file. */
export function useSpreadsheetDownloadMenu({
  title,
  getSource,
  exportExcel,
}: Pick<SpreadsheetDownloadMenuProps, "title" | "getSource" | "exportExcel">) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const [kind, setKind] = React.useState<Kind | null>(null);
  const [separator, setSeparator] = React.useState(CsvSeparator.SEMICOLON);
  const [scope, setScope] = React.useState(Scope.ACTIVE);
  const [orientation, setOrientation] = React.useState(
    PdfOrientation.LANDSCAPE,
  );
  /** null: không chạy; 0–100: tiến độ PDF. */
  const [progress, setProgress] = React.useState<number | null>(null);
  const abort = React.useRef<AbortController | null>(null);
  React.useEffect(() => () => abort.current?.abort(), []);

  const close = () => {
    abort.current?.abort();
    setKind(null);
  };

  const excel = async () => {
    const sheets = hideFilteredRows(getSource(Kind.EXCEL).sheets);
    const fileName = `${safeFileName(title)}.xlsx`;
    try {
      saveBlob(await exportExcel(title, sheets), fileName);
    } catch {
      downloadWorkbookFallback(title, sheets);
    }
    return fileName;
  };

  /** Các sheet cần lấy, đã bỏ phần ẩn; sheet trống thì bỏ qua. */
  const readViews = (target: Kind, all: boolean) => {
    const { sheets, activeSheetId } = getSource(target);
    const evaluated = evaluateWorkbook(sheets);
    return sheets
      .filter((s) => all || s.id === activeSheetId)
      .map((s) => buildSheetView(s, evaluated[s.id] ?? {}))
      .filter((view) => view.rowCount > 0);
  };

  const csv = () => {
    const [view] = readViews(Kind.CSV, false);
    if (!view) return null;
    const fileName = `${safeFileName(`${title} - ${view.name}`)}.csv`;
    saveBlob(
      new Blob([buildSheetCsv(view, separator)], {
        type: "text/csv;charset=utf-8",
      }),
      fileName,
    );
    return fileName;
  };

  const pdf = async (signal: AbortSignal) => {
    const views = readViews(Kind.PDF, scope === Scope.ALL);
    if (!views.length) return null;
    const now = new Date();
    const time = [
      now.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
      now.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }),
    ].join(" ");
    const blob = await buildSheetsPdf({
      title: title.trim() || t("v2.spreadsheet.page.untitled"),
      views,
      orientation,
      subtitle: (name) =>
        t("v2.spreadsheet.download.pdfSubtitle", { name, time }),
      pageLabel: (page, total) =>
        t("v2.spreadsheet.download.pdfPage", { page, total }),
      onProgress: setProgress,
      signal,
    });
    if (signal.aborted) throw new DOMException("Export aborted", "AbortError");
    const fileName = `${safeFileName(title)}.pdf`;
    saveBlob(blob, fileName);
    return fileName;
  };

  const run = async () => {
    const controller = new AbortController();
    abort.current = controller;
    setProgress(0);
    try {
      const fileName =
        kind === Kind.EXCEL
          ? await excel()
          : kind === Kind.CSV
            ? csv()
            : await pdf(controller.signal);
      showToast(
        fileName
          ? {
              title: t("v2.spreadsheet.download.done", { name: fileName }),
              variant: "success",
            }
          : { title: t("v2.spreadsheet.download.empty"), variant: "warning" },
      );
      if (!controller.signal.aborted) setKind(null);
    } catch {
      if (!controller.signal.aborted)
        showToast({
          title: t("v2.spreadsheet.download.failed"),
          variant: "destructive",
        });
    } finally {
      // Lượt bị hủy kết thúc sau khi lượt mới đã bắt đầu thì không đụng tới tiến độ mới.
      if (abort.current === controller) setProgress(null);
    }
  };

  return {
    kind,
    open: setKind,
    close,
    run,
    progress,
    separator,
    setSeparator,
    scope,
    setScope,
    orientation,
    setOrientation,
  };
}

export type SpreadsheetDownloadState = ReturnType<
  typeof useSpreadsheetDownloadMenu
>;
