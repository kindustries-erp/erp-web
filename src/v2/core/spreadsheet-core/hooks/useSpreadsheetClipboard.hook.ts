import * as React from "react";
import {
  copyCells,
  SPREADSHEET_MAX_COLS,
  SPREADSHEET_MAX_ROWS,
  formatCellAddress,
  normalizeSelectionRange,
  parseSmartNumber,
  shiftFormulaReferences,
  type EvaluatedCell,
  type SelectionRange,
  type SpreadsheetSheet,
} from "../model";
import { writeClipboardText } from "../utils/writeClipboardText";
import {
  buildSelectionClip,
  removeSelectionCells,
  sameTsv,
  type SpreadsheetInternalClip,
} from "./spreadsheetClipboard.helper";

export function useSpreadsheetClipboard({
  activeSheet,
  selection,
  evalMap,
  updateActiveSheet,
  onPasteNumericCount,
}: {
  activeSheet: SpreadsheetSheet;
  selection: SelectionRange;
  evalMap: Record<string, EvaluatedCell>;
  updateActiveSheet: (
    updater: (sheet: SpreadsheetSheet) => SpreadsheetSheet,
  ) => void;
  onPasteNumericCount?: (count: number) => void;
}) {
  const internalClipRef = React.useRef<SpreadsheetInternalClip | null>(null);

  const buildTsvFromSelection = React.useCallback((): string => {
    const clip = buildSelectionClip(activeSheet, selection, evalMap);
    internalClipRef.current = clip;
    return clip.text;
  }, [activeSheet, evalMap, selection]);

  const pasteTsvText = React.useCallback(
    (tsvText: string, options: { valuesOnly?: boolean } = {}) => {
      const { minRow, minCol } = normalizeSelectionRange(selection);
      const lines = tsvText.replace(/\r\n/g, "\n").split("\n");
      if (lines.length > 1 && lines[lines.length - 1] === "") {
        lines.pop();
      }

      // Text từ ứng dụng khác (hoặc copy cũ) thì không dùng công thức nội bộ.
      const clip = internalClipRef.current;
      const internal =
        !options.valuesOnly && clip && sameTsv(clip.text, tsvText)
          ? clip
          : null;
      let numericCount = 0;

      updateActiveSheet((sheet) => {
        const nextCells = copyCells(sheet.cells);
        const neededRows = Math.min(
          SPREADSHEET_MAX_ROWS,
          Math.max(sheet.rowCount, minRow + lines.length),
        );
        let neededCols = sheet.colCount;

        lines.forEach((line, rOffset) => {
          const cols = line.split("\t");
          neededCols = Math.min(
            SPREADSHEET_MAX_COLS,
            Math.max(neededCols, minCol + cols.length),
          );
          cols.forEach((rawText, cOffset) => {
            const targetRow = minRow + rOffset;
            const targetCol = minCol + cOffset;
            if (
              targetRow >= SPREADSHEET_MAX_ROWS ||
              targetCol >= SPREADSHEET_MAX_COLS
            )
              return;
            const addr = formatCellAddress(targetRow, targetCol);
            const internalCell = internal?.rows[rOffset]?.[cOffset];

            if (internalCell && internalCell.raw.startsWith("=")) {
              const shifted = shiftFormulaReferences(
                internalCell.raw,
                targetRow - internal.originRow,
                targetCol - internal.originCol,
              );
              nextCells[addr] = {
                raw: shifted,
                style: internalCell.style,
                ...(internalCell.note ? { note: internalCell.note } : {}),
              };
              return;
            }

            const parsed = parseSmartNumber(rawText);
            if (parsed.isNumeric) numericCount += 1;
            const nextRaw = parsed.isNumeric ? parsed.raw : rawText;
            const prevStyle = nextCells[addr]?.style;
            const nextStyle = parsed.suggestedFormat
              ? { ...prevStyle, format: parsed.suggestedFormat }
              : prevStyle;

            // Dán từ bản copy nội bộ thì ghi chú đi theo ô nguồn; text ngoài thì giữ ghi chú đích.
            const note = internal ? internalCell?.note : nextCells[addr]?.note;
            if (nextRaw === "" && !nextStyle && !note) {
              delete nextCells[addr];
            } else {
              nextCells[addr] = {
                raw: nextRaw,
                ...(nextStyle ? { style: nextStyle } : {}),
                ...(note ? { note } : {}),
              };
            }
          });
        });

        return {
          ...sheet,
          rowCount: neededRows,
          colCount: neededCols,
          cells: nextCells,
        };
      });

      if (numericCount > 0 && !activeSheet.pivot) {
        onPasteNumericCount?.(numericCount);
      }
    },
    [activeSheet.pivot, onPasteNumericCount, selection, updateActiveSheet],
  );

  /** Dán giá trị (Ctrl+Shift+V): bỏ công thức và style nguồn, giữ định dạng ô đích. */
  const pasteValuesText = React.useCallback(
    (tsvText: string) => pasteTsvText(tsvText, { valuesOnly: true }),
    [pasteTsvText],
  );

  /** Menu chuột phải: Ctrl+C/X đi qua sự kiện native trong lưới, không qua hàm này. */
  const copySelection = React.useCallback(
    () => writeClipboardText(buildTsvFromSelection()),
    [buildTsvFromSelection],
  );

  const cutSelection = React.useCallback(async () => {
    await copySelection();
    updateActiveSheet((sheet) => removeSelectionCells(sheet, selection));
  }, [copySelection, selection, updateActiveSheet]);

  return {
    copySelection,
    cutSelection,
    pasteTsvText,
    pasteValuesText,
    buildTsvFromSelection,
  };
}
