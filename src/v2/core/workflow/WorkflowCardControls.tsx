import type { MouseEvent } from "react";
import { ArrowUpRight, Lock } from "lucide-react";

import { V2Button } from "@/v2/shared/components/atoms/v2-button";

import type { WorkflowCardAction } from "./workflowCardAction.type";
import { activateOnPlainClick } from "./WorkflowCardAction";

interface WorkflowCardControlsProps {
  title: string;
  action: WorkflowCardAction;
  selected?: boolean;
}

const SLOT =
  "absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-md";

const stopPropagation = (event: MouseEvent) => event.stopPropagation();

/**
 * Hai vùng bấm của thẻ trên sơ đồ: thân thẻ để chọn (làm nổi) và nút bên phải để mở trang.
 * Thẻ khóa không có vùng bấm nào: chỉ còn ổ khóa kèm lý do ở chỗ nút mở trang.
 */
export function WorkflowCardControls({
  title,
  action,
  selected = false,
}: WorkflowCardControlsProps) {
  const lockedLabel = action.lockedReason
    ? `${title}. ${action.lockedReason}`
    : title;

  if (action.locked)
    return (
      <span
        role="img"
        aria-label={lockedLabel}
        title={action.lockedReason}
        className="absolute inset-0 flex cursor-not-allowed items-center justify-end rounded-md pr-3"
        onClick={stopPropagation}
      >
        <Lock aria-hidden className="h-4 w-4" />
      </span>
    );

  return (
    <>
      {/* Không gắn onClick: cú bấm nổi lên node và sơ đồ xử lý việc chọn thẻ. */}
      <V2Button
        type="button"
        variant="ghost"
        aria-label={title}
        aria-pressed={selected}
        className="absolute inset-0 h-auto w-auto rounded-md p-0 hover:bg-transparent hover:ring-1 hover:ring-ring focus-visible:ring-2 focus-visible:ring-ring"
      />
      <a
        href={action.href}
        aria-label={action.openLabel ?? title}
        title={action.openLabel ?? title}
        draggable={false}
        onClick={(event) => {
          stopPropagation(event);
          activateOnPlainClick(event, action);
        }}
        className={`${SLOT} group outline-none`}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground group-focus-visible:ring-2 group-focus-visible:ring-ring">
          <ArrowUpRight aria-hidden className="h-4 w-4" />
        </span>
      </a>
    </>
  );
}
