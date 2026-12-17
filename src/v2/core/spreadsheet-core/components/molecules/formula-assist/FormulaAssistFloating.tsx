import * as React from "react";
import { Popover, PopoverAnchor, PopoverContent } from "@/v2/shared/ui/popover";
import {
  FormulaAssistPopover,
  type FormulaAssistPopoverProps,
} from "./FormulaAssistPopover";

export interface FormulaAssistFloatingProps extends FormulaAssistPopoverProps {
  /** Phần tử neo (ô đang sửa hoặc ô nhập của thanh fx). */
  children: React.ReactNode;
}

const keepFocus = (e: Event) => e.preventDefault();

/**
 * Gợi ý hàm / chữ ký tham số dạng nổi: render qua portal ra `body` nên không bị
 * `overflow` của ô hay khung lưới cắt, tự lật lên trên khi sát mép dưới màn hình.
 * Không lấy focus: con trỏ vẫn ở ô nhập.
 */
export const FormulaAssistFloating: React.FC<FormulaAssistFloatingProps> = ({
  children,
  context,
  ...rest
}) => (
  <Popover open={Boolean(context)}>
    <PopoverAnchor asChild>{children}</PopoverAnchor>
    {context ? (
      <PopoverContent
        align="start"
        side="bottom"
        sideOffset={4}
        collisionPadding={8}
        onOpenAutoFocus={keepFocus}
        onCloseAutoFocus={keepFocus}
        data-formula-assist="true"
        className="w-auto border-0 bg-transparent p-0 shadow-none backdrop-blur-none dark:border-0"
      >
        <FormulaAssistPopover context={context} {...rest} />
      </PopoverContent>
    ) : null}
  </Popover>
);
FormulaAssistFloating.displayName = "FormulaAssistFloating";
