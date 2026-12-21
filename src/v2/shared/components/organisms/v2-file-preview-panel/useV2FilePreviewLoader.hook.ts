import * as React from "react";
import { showExcelDates } from "./excelDateCells";
import type {
  V2ExcelSheetData,
  V2FilePreviewFile,
  V2FilePreviewKind,
} from "./V2FilePreviewPanel.type";

interface LoadedPreviewState {
  loading: boolean;
  error: string | null;
  textContent: string | null;
  docxBuffer: ArrayBuffer | null;
  sheets: V2ExcelSheetData[];
}

const MAX_EXCEL_ROWS = 500;

export function useV2FilePreviewLoader(
  file: V2FilePreviewFile | null,
  kind: V2FilePreviewKind,
) {
  const [state, setState] = React.useState<LoadedPreviewState>({
    loading: false,
    error: null,
    textContent: null,
    docxBuffer: null,
    sheets: [],
  });

  React.useEffect(() => {
    if (!file) {
      setState({
        loading: false,
        error: null,
        textContent: null,
        docxBuffer: null,
        sheets: [],
      });
      return;
    }

    if (kind === "text" && file.text !== undefined) {
      setState({
        loading: false,
        error: null,
        textContent: file.text,
        docxBuffer: null,
        sheets: [],
      });
      return;
    }

    if (
      (!file.url && !file.fetchBlob) ||
      (kind !== "text" && kind !== "excel" && kind !== "word")
    ) {
      setState({
        loading: false,
        error: null,
        textContent: null,
        docxBuffer: null,
        sheets: [],
      });
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    const run = async () => {
      setState({
        loading: true,
        error: null,
        textContent: null,
        docxBuffer: null,
        sheets: [],
      });
      try {
        const blob = file.fetchBlob
          ? await file.fetchBlob()
          : await (async () => {
              const res = await fetch(file.url!, { signal: controller.signal });
              if (!res.ok) throw new Error(`HTTP ${res.status}`);
              return res.blob();
            })();

        if (kind === "text") {
          const text = await blob.text();
          if (!cancelled) {
            setState({
              loading: false,
              error: null,
              textContent: text,
              docxBuffer: null,
              sheets: [],
            });
          }
          return;
        }

        const buffer = await blob.arrayBuffer();

        if (kind === "excel") {
          const XLSX = await import("xlsx");
          const wb = XLSX.read(buffer, { type: "array", cellNF: true });
          const sheets: V2ExcelSheetData[] = wb.SheetNames.map((name) => {
            const ws = wb.Sheets[name];
            showExcelDates(ws, XLSX.SSF);
            const raw = XLSX.utils.sheet_to_json<unknown[]>(ws, {
              header: 1,
              defval: "",
            });
            return {
              name,
              rows: raw
                .slice(0, MAX_EXCEL_ROWS)
                .map((r) =>
                  Array.isArray(r) ? r.map((c) => String(c ?? "")) : [],
                ),
            };
          });
          if (!cancelled) {
            setState({
              loading: false,
              error: null,
              textContent: null,
              docxBuffer: null,
              sheets,
            });
          }
          return;
        }

        if (kind === "word" && !cancelled) {
          setState({
            loading: false,
            error: null,
            textContent: null,
            docxBuffer: buffer,
            sheets: [],
          });
        }
      } catch (err) {
        if (cancelled) return;
        setState({
          loading: false,
          error: err instanceof Error ? err.message : "Failed to load file",
          textContent: null,
          docxBuffer: null,
          sheets: [],
        });
      }
    };

    void run();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [file, kind]);

  return state;
}
