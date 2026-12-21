import type { MouseEvent } from "react";
import { Lock } from "lucide-react";

import type { WorkflowCardAction as CardAction } from "./workflowCardAction.type";

interface WorkflowCardActionProps {
  title: string;
  action: CardAction;
}

const isPlainClick = (event: MouseEvent) =>
  event.button === 0 &&
  !event.ctrlKey &&
  !event.metaKey &&
  !event.shiftKey &&
  !event.altKey;

/** Bấm thường thì mở trang trong ứng dụng; bấm kèm phím để trình duyệt tự xử lý `href`. */
export function activateOnPlainClick(event: MouseEvent, action: CardAction) {
  if (!action.onActivate || !isPlainClick(event)) return;
  event.preventDefault();
  action.onActivate();
}

/** Lớp phủ kín một dòng danh sách: liên kết mở trang, hoặc ổ khóa kèm lý do khi không được phép. */
export function WorkflowCardAction({ title, action }: WorkflowCardActionProps) {
  if (action.locked) {
    const label = action.lockedReason
      ? `${title}. ${action.lockedReason}`
      : title;
    return (
      <div
        role="img"
        aria-label={label}
        title={action.lockedReason}
        className="absolute inset-0 flex cursor-not-allowed items-center justify-end pr-2"
      >
        <Lock aria-hidden className="h-4 w-4" />
      </div>
    );
  }

  return (
    <a
      href={action.href}
      aria-label={title}
      draggable={false}
      onClick={(event) => activateOnPlainClick(event, action)}
      className="absolute inset-0 rounded-md outline-none hover:ring-1 hover:ring-ring focus-visible:ring-2 focus-visible:ring-ring"
    />
  );
}
