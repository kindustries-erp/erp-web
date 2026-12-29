import * as React from "react";
import { V2CopyButton, V2Text, V2Tooltip } from "@/v2/shared/components";
import type { InvoiceCopyCellProps } from "./InvoiceCopyCell.type";

/** Nút copy hiện khi rê chuột hoặc focus; màn cảm ứng không có hover nên luôn hiện. */
const COPY_CLASS =
  "h-5 w-5 shrink-0 p-0 text-muted-fg opacity-0 transition-opacity hover:bg-transparent hover:text-foreground focus-visible:opacity-100 group-hover/copy:opacity-100 [@media(hover:none)]:opacity-100";

/** Ô một giá trị (ký hiệu, tên đối tác, MST) có nút copy; dài thì cắt, rê chuột xem đủ. */
export const InvoiceCopyCell: React.FC<InvoiceCopyCellProps> = ({
  value,
  copyLabel,
  mono,
}) => {
  const text = value?.trim() || "";
  if (!text) {
    return (
      <V2Text as="span" variant="body-sm" color="muted">
        —
      </V2Text>
    );
  }
  return (
    // Ô tự có tooltip: báo bảng đừng bọc tooltip nữa, vì lúc bọc `<td>` bị dựng lại và mất cú bấm copy
    <div
      data-ellipsis-tooltip="true"
      className="group/copy flex w-full min-w-0 items-center gap-1"
    >
      <V2Tooltip content={text}>
        <V2Text
          as="span"
          variant="body-sm"
          weight={mono ? undefined : "medium"}
          truncate
          className={mono ? "min-w-0 font-mono select-text" : "min-w-0"}
        >
          {text}
        </V2Text>
      </V2Tooltip>
      <V2CopyButton value={text} label={copyLabel} className={COPY_CLASS} />
    </div>
  );
};
InvoiceCopyCell.displayName = "InvoiceCopyCell";
