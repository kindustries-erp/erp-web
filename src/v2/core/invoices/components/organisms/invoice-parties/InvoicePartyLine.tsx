import * as React from "react";
import { V2CopyButton, V2Text } from "@/v2/shared/components";
import {
  AppTooltip,
  useEllipsisTooltip,
} from "@/v2/shared/components/atoms/v2-tooltip";
import { useViewport } from "@/v2/shared/hooks/useViewport";

export interface InvoicePartyLineProps {
  /** Bỏ trống thì chỉ hiện giá trị (dòng tên) */
  label?: string;
  /** Trống thì ẩn cả dòng */
  value?: string;
  copyable?: boolean;
  strong?: boolean;
}

/**
 * Một thông tin của bên bán hoặc bên mua, luôn nằm trên một hàng; bị cắt thì rê chuột xem đủ.
 * Điện thoại không có tooltip nên cho xuống hàng.
 */
export const InvoicePartyLine: React.FC<InvoicePartyLineProps> = ({
  label,
  value,
  copyable = false,
  strong = false,
}) => {
  const { isMobile } = useViewport();
  const ellipsis = useEllipsisTooltip<HTMLElement>();
  if (!value) return null;

  return (
    <div className="flex min-h-6 min-w-0 items-center gap-1.5">
      {label && (
        <V2Text variant="body-sm" color="muted" className="shrink-0">
          {label}
        </V2Text>
      )}
      <AppTooltip
        content={ellipsis.truncatedText ?? value}
        side="bottom"
        open={ellipsis.open}
        onOpenChange={ellipsis.onOpenChange}
      >
        <V2Text
          ref={ellipsis.targetRef}
          variant={strong ? "body" : "body-sm"}
          weight={strong ? "semibold" : "medium"}
          truncate={!isMobile}
          className={isMobile ? "min-w-0 break-words" : "min-w-0"}
        >
          {value}
        </V2Text>
      </AppTooltip>
      {copyable && <V2CopyButton value={value} className="shrink-0" />}
    </div>
  );
};
InvoicePartyLine.displayName = "InvoicePartyLine";
