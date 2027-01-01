import {
  SpreadsheetPivotGrandTotalScope as Scope,
  SpreadsheetPivotLayout as Layout,
  SpreadsheetPivotSubtotalPosition as Position,
} from "../../domain/enums/pivot.enum";
import type { SpreadsheetPivotOptions } from "../../domain/types/pivot.types";

export interface PivotDisplay {
  layout: Layout;
  /** null là không hiện tổng phụ. */
  subtotal: Position | null;
  /** Cột tổng cộng bên phải và dòng tổng cộng dưới cùng. */
  totalColumn: boolean;
  totalRow: boolean;
  repeatLabels: boolean;
  blankRows: boolean;
}

/**
 * Cách trình bày thật sự áp dụng. Pivot lưu trước đây thiếu các trường mới thì hiện như cũ;
 * lựa chọn không hợp với kiểu bảng thì bỏ qua như Excel (Dạng bảng không có tổng đầu nhóm,
 * Gọn không có lặp lại nhãn).
 */
export function pivotDisplay(options: SpreadsheetPivotOptions): PivotDisplay {
  const layout = options.layout ?? Layout.TABULAR;
  const scope = options.grandTotalScope ?? Scope.BOTH;
  const position =
    layout === Layout.TABULAR
      ? Position.BOTTOM
      : (options.subtotalPosition ?? Position.BOTTOM);
  return {
    layout,
    subtotal: options.subtotal ? position : null,
    totalColumn: options.grandTotal && scope !== Scope.BOTTOM_ROW,
    totalRow: options.grandTotal && scope !== Scope.RIGHT_COLUMN,
    repeatLabels: layout !== Layout.COMPACT && Boolean(options.repeatLabels),
    blankRows: Boolean(options.blankRows),
  };
}
