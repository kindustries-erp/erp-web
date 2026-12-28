import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DrawerInfoGrid } from "@/v2/shared/components/molecules/v2-drawer-info-grid";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { CashflowVoucherRecord } from "../../../domain/types/cashflowVoucher.types";
import { CashflowStatusBadge } from "../cashflow-status-badge";

export interface CashflowVoucherInfoProps {
  record: CashflowVoucherRecord;
  /** Biển số khi phiếu không gắn phiếu dịch vụ (có gắn thì biển số nằm ở phần phiếu dịch vụ). */
  licensePlate?: string | null;
  /** Chỗ module gắn cảnh báo nghi nhập sai. */
  warningSlot?: React.ReactNode;
  /** Nhãn hiển thị của nội dung phiếu (module cấp); không truyền thì hiện đúng chuỗi đã lưu. */
  formatContent?: (value: string | null | undefined) => string;
}

const k = (key: string) => `v2.cashflowVouchers.${key}`;
const dmy = (iso: string) => iso.slice(0, 10).split("-").reverse().join("/");

/**
 * Thông tin chung của phiếu ở chế độ xem. Bốn ô đầu cùng chỗ với bốn ô chính của form;
 * đối tượng, phiếu dịch vụ và ghi chú nằm ở phần khác của drawer.
 */
export const CashflowVoucherInfo: React.FC<CashflowVoucherInfoProps> = ({
  record: r,
  licensePlate,
  warningSlot,
  formatContent,
}) => {
  const { t } = useV2Translation();
  const rows: [string, React.ReactNode][] = [
    ["voucherType", t(k(`type.${r.voucherType}`), r.voucherType)],
    [
      "amount",
      <V2Text as="span" weight="semibold" className="tabular-nums">
        {formatAmount(r.amount)}
      </V2Text>,
    ],
    ["transDate", dmy(r.transDate)],
    ["paymentMethod", r.paymentMethod],
    [
      "paymentContent",
      formatContent ? formatContent(r.paymentContent) : r.paymentContent,
    ],
    ["voucherCode", r.voucherCode],
    [
      "status",
      <CashflowStatusBadge status={r.status} voucherType={r.voucherType} />,
    ],
    ["source", t(k(`source.${r.source}`), r.source)],
    ...(licensePlate
      ? [["licensePlate", licensePlate] as [string, React.ReactNode]]
      : []),
  ];

  return (
    <div className="flex flex-col gap-3" data-testid="cashflow-voucher-info">
      {warningSlot}
      <V2DrawerInfoGrid
        rows={rows.map(([key, value]) => ({
          key,
          label: t(k(`fields.${key}`)),
          value: value || "—",
        }))}
      />
    </div>
  );
};
