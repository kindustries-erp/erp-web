import type * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";

/** Một nhóm của form phiếu: tiêu đề thu gọn được, `sectionKey` cho thanh mục lục. */
export function GarageVoucherFormSection({
  sectionKey,
  title,
  className,
  children,
}: {
  sectionKey: string;
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <DrawerSection
      title={title}
      collapsible
      sectionKey={sectionKey}
      className={className}
    >
      <div data-testid={`garage-voucher-section-${sectionKey}`}>{children}</div>
    </DrawerSection>
  );
}

/** Slot của module bị khóa (mờ, `fieldset disabled`) khi phiếu chưa có số tiền. */
export function GarageVoucherGatedSlot({
  locked,
  className,
  testId,
  children,
}: {
  locked: boolean;
  className: string;
  testId?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-testid={testId}
      className={`${className}${locked ? " opacity-60" : ""}`}
    >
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
