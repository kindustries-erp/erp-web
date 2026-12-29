import React from "react";
import { ClipboardCheck } from "lucide-react";
import { useT } from "@/core/i18n";
import { V2Button } from "@/v2/shared/components";

interface V2ShellApprovalsNodeProps {
  /** Số chứng từ đang chờ người đăng nhập duyệt. */
  count: number;
  href: string;
  onOpen: () => void;
}

const MAX_SHOWN = 99;

/**
 * Lối vào hộp "Chờ tôi duyệt" cạnh chuông thông báo, kèm số chứng từ đang chờ.
 * Là thẻ `a` để mở được ở tab mới; bấm thường thì điều hướng trong shell.
 */
export function V2ShellApprovalsNode({
  count,
  href,
  onOpen,
}: V2ShellApprovalsNodeProps) {
  const t = useT();
  const label = t("nav.items.approvals", "Chờ duyệt");

  return (
    <V2Button
      asChild
      variant="ghost"
      size="icon-sm"
      className="h-8 w-auto min-w-8 gap-1 rounded-lg px-1.5 text-muted-fg hover:bg-accent/60 hover:text-foreground sm:h-5 sm:min-w-5 sm:gap-0.5 sm:px-1"
    >
      <a
        href={href}
        title={label}
        aria-label={count > 0 ? `${label}: ${count}` : label}
        data-testid="shell-approvals"
        onClick={(event) => {
          if (event.ctrlKey || event.metaKey || event.shiftKey) return;
          event.preventDefault();
          onOpen();
        }}
      >
        <ClipboardCheck className="h-[18px] w-[18px] text-foreground/85 sm:h-3 sm:w-3" />
        {count > 0 && (
          <span
            data-testid="shell-approvals-count"
            className="rounded-full bg-destructive px-1 text-[10px] font-semibold leading-4 text-destructive-foreground sm:leading-[14px]"
          >
            {count > MAX_SHOWN ? `${MAX_SHOWN}+` : count}
          </span>
        )}
      </a>
    </V2Button>
  );
}
