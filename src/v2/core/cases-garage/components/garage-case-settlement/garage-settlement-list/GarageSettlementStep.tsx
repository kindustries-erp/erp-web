import type * as React from "react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import type { SettlementStepStatus } from "../garageCaseSettlement.helper";

/** Một hàng Tiền, Sao kê hoặc Hóa đơn của khoản: chứng từ ở giữa, tình trạng bên phải. */
export function GarageSettlementStep({
  label,
  status,
  children,
}: {
  label: string;
  status: SettlementStepStatus;
  children?: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[4rem_minmax(0,1fr)] items-start gap-x-3 gap-y-1 pt-1.5 md:grid-cols-[4.5rem_minmax(0,1fr)_auto]">
      <V2Text variant="caption" color="muted" className="leading-6">
        {label}
      </V2Text>
      <V2Stack className="min-w-0">
        {children || (
          <V2Text variant="caption" color="muted" className="leading-6">
            —
          </V2Text>
        )}
      </V2Stack>
      <V2Badge
        size="sm"
        variant={status.variant}
        className="col-start-2 justify-self-start md:col-start-auto"
      >
        {status.label}
      </V2Badge>
    </div>
  );
}

export interface GarageSettlementDocProps {
  code: string;
  detail?: string;
  /** Có thì mã bấm được để mở xem chứng từ. */
  onOpen?: () => void;
  openLabel?: string;
  /** Nút gỡ hoặc hủy; không có quyền thì bỏ. */
  removeLabel?: string;
  onRemove?: () => void;
}

/** Một chứng từ trong hàng: mã, số tiền và nút gỡ. */
export function GarageSettlementDoc({
  code,
  detail,
  onOpen,
  openLabel,
  removeLabel,
  onRemove,
}: GarageSettlementDocProps) {
  return (
    <div className="flex min-h-6 flex-wrap items-center gap-x-2 gap-y-1">
      {onOpen ? (
        <V2Button
          type="button"
          size="xs"
          variant="link"
          className="h-auto min-h-11 p-0 font-medium md:min-h-0"
          aria-label={openLabel}
          onClick={onOpen}
        >
          {code}
        </V2Button>
      ) : (
        <V2Text variant="caption" weight="medium" className="break-words">
          {code}
        </V2Text>
      )}
      {detail && (
        <V2Text variant="caption" className="tabular-nums">
          {`· ${detail}`}
        </V2Text>
      )}
      {onRemove && (
        <V2Button
          type="button"
          size="xs"
          variant="outline"
          className="min-h-11 md:min-h-0"
          aria-label={`${removeLabel} ${code}`}
          onClick={onRemove}
        >
          {removeLabel}
        </V2Button>
      )}
    </div>
  );
}
