import { ArrowUpRight } from "lucide-react";

import { activateOnPlainClick } from "./WorkflowCardAction";
import type { WorkflowHeaderAction } from "./workflowCardAction.type";

interface WorkflowHeaderTitleProps {
  title: string;
  action?: WorkflowHeaderAction;
}

/**
 * Tên cột hoặc tên lane. Có hành động thì là liên kết mở trang chi tiết (bấm thường gọi
 * `onActivate`, bấm kèm phím để trình duyệt xử lý `href`); không có thì là chữ thường.
 * Khung cột và lane tắt nhận chuột để không chặn thẻ, nên liên kết tự bật lại cho riêng nó.
 */
export function WorkflowHeaderTitle({
  title,
  action,
}: WorkflowHeaderTitleProps) {
  if (!action) return <span>{title}</span>;
  return (
    <a
      href={action.href}
      aria-label={action.label ?? title}
      title={action.label ?? title}
      draggable={false}
      onClick={(event) => {
        event.stopPropagation();
        activateOnPlainClick(event, action);
      }}
      className="nodrag nopan inline-flex items-center gap-1 rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
      style={{ pointerEvents: "auto", color: "inherit", cursor: "pointer" }}
    >
      <span>{title}</span>
      <ArrowUpRight aria-hidden size={13} strokeWidth={2.5} />
    </a>
  );
}
