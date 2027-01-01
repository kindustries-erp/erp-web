import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  materializePivots,
  SpreadsheetPivotAggregate,
  type MaterializedWorkbook,
  type SpreadsheetPivotLabels,
  type SpreadsheetSheet,
} from "../model";

/** Chữ engine pivot ghi vào ô, theo ngôn ngữ đang dùng. */
export function usePivotLabels(): SpreadsheetPivotLabels {
  const { t } = useV2Translation();
  return React.useMemo(
    () => ({
      blank: t("v2.spreadsheet.pivot.blank", "(trống)"),
      total: t("v2.spreadsheet.pivot.grandTotal", "Tổng cộng"),
      subtotal: t("v2.spreadsheet.pivot.subtotalPrefix", "Tổng"),
      rowLabels: t("v2.spreadsheet.pivot.rowLabels", "Nhãn hàng"),
      column: t("v2.spreadsheet.pivot.column", "Cột"),
      aggregates: Object.fromEntries(
        Object.values(SpreadsheetPivotAggregate).map((a) => [
          a,
          t(`v2.spreadsheet.pivot.aggregate.${a}`),
        ]),
      ) as SpreadsheetPivotLabels["aggregates"],
    }),
    [t],
  );
}

/**
 * Workbook đã tính công thức và dựng ô pivot. Bản này dùng để vẽ, lưu, ghi nháp và xuất;
 * lịch sử hoàn tác giữ bản thô (chỉ có cấu hình pivot).
 */
export function usePivotWorkbook(
  sheets: SpreadsheetSheet[],
): MaterializedWorkbook {
  const labels = usePivotLabels();
  return React.useMemo(
    () => materializePivots(sheets, labels),
    [sheets, labels],
  );
}
