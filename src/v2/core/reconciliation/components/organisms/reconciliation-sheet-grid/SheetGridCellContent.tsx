import type * as React from "react";
import { ArrowUpRight, Check, Lock, X } from "lucide-react";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import type {
  SheetGridCellView,
  SheetGridColumn,
  SheetGridValue,
} from "../../../domain/types/sheetGrid.types";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import { SHEET_FLOW_CLASS, signedFlow } from "./SheetGrid.styles";

export interface SheetGridCellContentProps {
  column: SheetGridColumn;
  /** Giá trị đã định dạng. */
  text: string;
  value: SheetGridValue;
  cell?: SheetGridCellView;
  onOpenLink: (event: React.MouseEvent) => void;
  onRemove: () => void;
  onAccept: () => void;
}

const stop = (event: React.MouseEvent) => event.stopPropagation();

/** Nội dung ô khi không sửa: nút bỏ hàng, nhãn kết luận, gợi ý, liên kết hoặc chữ. */
export const SheetGridCellContent: React.FC<SheetGridCellContentProps> = ({
  column,
  text,
  value,
  cell,
  onOpenLink,
  onRemove,
  onAccept,
}) => {
  const k = useReconciliationText();
  if (cell?.repeat) {
    return cell.repeat === "code" ? (
      <V2Text as="span" variant="body-sm" color="muted" truncate>
        ↳ {text}
      </V2Text>
    ) : null;
  }
  if (cell?.removeLabel) {
    return (
      <V2Button
        variant="ghost"
        size="icon-xs"
        tabIndex={-1}
        aria-label={cell.removeLabel}
        title={cell.removeLabel}
        onClick={onRemove}
      >
        <X aria-hidden className="h-3.5 w-3.5" />
      </V2Button>
    );
  }
  if (cell?.badge && text) {
    return (
      <V2Badge size="xs" variant={cell.badge} className="max-w-full truncate">
        {text}
      </V2Badge>
    );
  }
  if (cell?.suggestion && !text) {
    const { strong, acceptLabel } = cell.suggestion;
    return (
      <span className="flex items-center gap-1">
        <V2Text
          as="span"
          variant="body-sm"
          className={cn(
            "min-w-0 flex-1 truncate italic",
            strong ? "text-success" : "text-muted-foreground",
          )}
        >
          {cell.suggestion.text}
        </V2Text>
        <V2Button
          variant="outline"
          size="icon-xs"
          tabIndex={-1}
          aria-label={acceptLabel}
          title={acceptLabel}
          onClick={onAccept}
          onMouseDown={stop}
          onDoubleClick={stop}
          className="h-5 w-5 shrink-0"
        >
          <Check aria-hidden className="h-3.5 w-3.5" />
        </V2Button>
      </span>
    );
  }
  const editable = Boolean(cell?.editable);
  if (cell?.link && text && !editable) {
    return (
      <V2Button
        variant="link"
        size="xs"
        tabIndex={-1}
        className="h-auto max-w-full justify-start truncate p-0 text-foreground underline decoration-primary underline-offset-2"
        onClick={onOpenLink}
      >
        {cell.lockedBy && (
          <Lock aria-hidden className="mr-1 inline h-3 w-3 shrink-0" />
        )}
        {[text, cell.lockedBy].filter(Boolean).join(" · ")}
      </V2Button>
    );
  }
  const flow =
    cell?.flow ??
    column.flow ??
    (column.signed ? signedFlow(value) : undefined);
  const opensLink = editable && Boolean(cell?.link && text);
  return (
    <>
      <V2Text
        as="span"
        variant="body-sm"
        className={cn(
          "block truncate",
          opensLink && "pr-5",
          !text && "text-muted-foreground",
          flow && SHEET_FLOW_CLASS[flow],
          cell?.flow && "font-semibold",
          column.pinned && column.tone === "fill" && "font-medium",
        )}
      >
        {cell?.flow && text && (cell.flow === "in" ? "↓ " : "↑ ")}
        {text || cell?.placeholder}
      </V2Text>
      {opensLink && (
        // Ô vừa sửa được vừa là liên kết: bấm ô để chọn, bấm đúp để đổi, bấm nút này để mở chứng từ.
        <V2Button
          variant="ghost"
          size="icon-xs"
          tabIndex={-1}
          aria-label={k("sheetGrid.openLink", { code: text })}
          title={k("sheetGrid.openLink", { code: text })}
          onClick={onOpenLink}
          onDoubleClick={stop}
          className="absolute right-0.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
        >
          <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
        </V2Button>
      )}
    </>
  );
};
SheetGridCellContent.displayName = "SheetGridCellContent";
