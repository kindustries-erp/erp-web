import type { ReconciliationSheet } from "../types/reconciliationUi.types";

/** Số liệu cho dòng chú thích và bảng hướng dẫn. Ở sheet tra cứu thì hướng dẫn sheet điền đầu tiên. */
export function sheetGuidance<Sheet extends string>(
  sheets: ReconciliationSheet<Sheet>[],
  fillKeys: readonly Sheet[],
  current: ReconciliationSheet<Sheet>,
  onSelectSheet: (key: string) => void,
) {
  const fillSheets = sheets.filter((s) => fillKeys.includes(s.key));
  const fillable = fillKeys.includes(current.key);
  const { label: sheetLabel, columns } = fillable ? current : fillSheets[0];
  return {
    guide: { sheetLabel, columns },
    legend: { fillable, fillSheets, onSelectSheet },
  };
}
