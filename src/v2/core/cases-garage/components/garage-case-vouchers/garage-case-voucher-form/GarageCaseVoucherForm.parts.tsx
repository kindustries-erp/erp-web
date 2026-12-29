import type * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";

/** Một nhóm của form phiếu: tiêu đề thu gọn được, `sectionKey` cho thanh mục lục. */
export function GarageVoucherFormSection({
  sectionKey,
  title,
  children,
}: {
  sectionKey: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <DrawerSection title={title} collapsible sectionKey={sectionKey}>
      <div data-testid={`garage-voucher-section-${sectionKey}`}>{children}</div>
    </DrawerSection>
  );
}

/** Slot của module bị khóa (mờ, `fieldset disabled`) khi phiếu chưa có số tiền. */
export function GarageVoucherGatedSlot({
  locked,
  className,
  children,
}: {
  locked: boolean;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`${className}${locked ? " opacity-60" : ""}`}>
      <fieldset disabled={locked} className="contents">
        {children}
      </fieldset>
    </div>
  );
}

/** Gợi ý "nhập số tiền trước" ở đầu nhóm xe/phiếu DV khi phần đó đang khóa. */
export function GarageVoucherAmountHint({
  text,
  className,
}: {
  text: string;
  className: string;
}) {
  return (
    <V2Text
      variant="caption"
      color="muted"
      data-testid="garage-voucher-amount-first"
      className={className}
    >
      {text}
    </V2Text>
  );
}

/** Lỗi API trả về khi lưu, hiện ở đầu form. */
export function GarageVoucherSubmitError({
  message,
}: {
  message?: string | null;
}) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
    >
      {message}
    </div>
  );
}
