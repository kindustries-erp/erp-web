import * as React from "react";
import { AppTooltip } from "@/v2/shared/components/atoms/v2-tooltip";

interface CellAnchorProps {
  cellRef: React.RefObject<HTMLTableCellElement>;
}

/** Trigger không render gì: trỏ ref của Radix vào `<td>` có sẵn. */
const CellAnchor = React.forwardRef<HTMLTableCellElement, CellAnchorProps>(
  ({ cellRef }, ref) => {
    React.useImperativeHandle(ref, () => cellRef.current!, [cellRef]);
    return null;
  },
);
CellAnchor.displayName = "CellAnchor";

interface V2TableDataCellTooltipProps extends CellAnchorProps {
  text: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Tooltip của ô, đặt bên trong `<td>`. Không bọc `<td>` bằng Tooltip khi cần mới bọc: cây React đổi
 * sẽ dựng lại cả ô, popover hoặc nút đang bấm trong ô bị gỡ giữa chừng.
 */
export const V2TableDataCellTooltip: React.FC<V2TableDataCellTooltipProps> = ({
  cellRef,
  text,
  open,
  onOpenChange,
}) => (
  <AppTooltip
    content={text}
    side="bottom"
    open={open}
    onOpenChange={onOpenChange}
  >
    <CellAnchor cellRef={cellRef} />
  </AppTooltip>
);
V2TableDataCellTooltip.displayName = "V2TableDataCellTooltip";
