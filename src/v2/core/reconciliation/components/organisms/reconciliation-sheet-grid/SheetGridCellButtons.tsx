import type * as React from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import { V2Button } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import type { SheetGridCellView } from "../../../domain/types/sheetGrid.types";
import { useReconciliationText } from "../../../hooks/useReconciliationText";

export interface SheetGridCellButtonsProps {
  /** Mã chứng từ đang có trong ô. */
  code: string;
  add: SheetGridCellView["add"];
  onAdd: () => void;
  onOpenLink: (event: React.MouseEvent) => void;
}

const stop = (event: React.MouseEvent) => event.stopPropagation();

/** Ô vừa sửa được vừa là liên kết: bấm ô để chọn, bấm đúp để đổi; nút để thêm chứng từ nữa và mở chứng từ. */
export const SheetGridCellButtons: React.FC<SheetGridCellButtonsProps> = ({
  code,
  add,
  onAdd,
  onOpenLink,
}) => {
  const k = useReconciliationText();
  const open = k("sheetGrid.openLink", { code });
  return (
    <span className="absolute right-0.5 top-1/2 flex -translate-y-1/2 items-center gap-0.5">
      {add && (
        // Không dùng `disabled`: nút mờ vẫn phải hiện lý do khi rê chuột hoặc bấm.
        <V2Button
          variant="outline"
          size="icon-xs"
          tabIndex={-1}
          aria-label={add.label}
          aria-disabled={add.disabled}
          title={add.label}
          onClick={onAdd}
          onMouseDown={stop}
          onDoubleClick={stop}
          className={cn("h-5 w-5", add.disabled && "opacity-40")}
        >
          <Plus aria-hidden className="h-3.5 w-3.5" />
        </V2Button>
      )}
      <V2Button
        variant="ghost"
        size="icon-xs"
        tabIndex={-1}
        aria-label={open}
        title={open}
        onClick={onOpenLink}
        onDoubleClick={stop}
        className="h-5 w-5 text-muted-foreground"
      >
        <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
      </V2Button>
    </span>
  );
};
SheetGridCellButtons.displayName = "SheetGridCellButtons";
