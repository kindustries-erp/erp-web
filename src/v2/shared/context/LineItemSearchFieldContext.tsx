import * as React from "react";
import { V2Input } from "@/v2/shared/components/atoms/v2-input";

/** Hàng chọn từ gợi ý danh mục. */
export interface LineItemSearchPick {
  itemCode: string;
  itemName: string;
  unit?: string;
  /** Loại hàng theo danh mục (ví dụ garage: DV, PT, VT...). */
  itemType?: string;
  /** Dịch vụ gia công ngoài (GCN) theo danh mục. */
  isOutsourced?: boolean;
  /** Đơn giá bán theo danh mục; không có thì danh mục chưa có giá. */
  unitPrice?: number;
  /** Giá vốn (giá mua) theo danh mục; không có thì danh mục chưa có giá. */
  unitCost?: number;
}

export enum LineItemSearchFieldKind {
  CODE = "code",
  NAME = "name",
}

export interface LineItemSearchFieldProps {
  value: string;
  ariaLabel: string;
  /** Ô mã hay ô tên: quyết định nhãn gợi ý hiện trong danh sách. */
  field: LineItemSearchFieldKind;
  placeholder?: string;
  className?: string;
  /** Ô tự giãn nhiều dòng khi chữ dài (ô tên); không có provider thì vẫn là ô một dòng. */
  multiline?: boolean;
  /** Người dùng gõ tự do (chưa chọn gợi ý). */
  onTextChange: (text: string) => void;
  /** Chọn một hàng từ gợi ý. */
  onPick: (pick: LineItemSearchPick) => void;
}

const LineItemSearchFieldContext =
  React.createContext<React.ComponentType<LineItemSearchFieldProps> | null>(
    null,
  );

/**
 * Module thay ô mã/tên hàng của bảng dòng bằng ô tìm theo danh mục (gõ mã hoặc tên đều tìm).
 * Không có provider thì là ô nhập tay.
 */
export const LineItemSearchFieldProvider = LineItemSearchFieldContext.Provider;

export function LineItemSearchInput(props: LineItemSearchFieldProps) {
  const Custom = React.useContext(LineItemSearchFieldContext);
  if (Custom) return <Custom {...props} />;
  return (
    <V2Input
      sizeVariant="xs"
      aria-label={props.ariaLabel}
      className={props.className}
      value={props.value}
      placeholder={props.placeholder}
      onChange={(e) => props.onTextChange(e.target.value)}
    />
  );
}
