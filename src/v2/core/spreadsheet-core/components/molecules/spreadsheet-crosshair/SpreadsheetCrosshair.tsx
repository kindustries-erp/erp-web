import * as React from "react";
import { useSpreadsheetCrosshairStore } from "../../../stores/useSpreadsheetCrosshairStore";

export interface SpreadsheetCrosshairProps {
  /** Selector của hàng (`tr`) và của ô trong cột đang đứng; null là chưa đứng ở ô nào. */
  row: string;
  col: string;
  /** Selector của mọi ô dữ liệu, để không tô số dòng. */
  cell: string;
}

const TINT = "color-mix(in srgb, var(--primary) 7%, transparent)";

/**
 * Tô nhạt hàng và cột của ô đang đứng. Đặt trong khung lưới. Dùng một luật CSS thay cho prop ở từng ô để bảng nghìn
 * dòng không phải vẽ lại khi đi phím; vùng đang quét có màu riêng nên vẫn nổi hơn. Không áp dụng khi in.
 */
export const SpreadsheetCrosshair: React.FC<SpreadsheetCrosshairProps> = ({
  row,
  col,
  cell,
}) => {
  const enabled = useSpreadsheetCrosshairStore((s) => s.enabled);
  const scope = React.useId();
  if (!enabled) return null;
  const grid = `:has(> [data-crosshair="${scope}"])`;
  return (
    <style data-crosshair={scope}>
      {`@media screen{${grid} ${row} ${cell}:not(${col}),${grid} tr:not(${row}) ${cell}${col}{background-image:linear-gradient(${TINT},${TINT})}}`}
    </style>
  );
};
SpreadsheetCrosshair.displayName = "SpreadsheetCrosshair";
