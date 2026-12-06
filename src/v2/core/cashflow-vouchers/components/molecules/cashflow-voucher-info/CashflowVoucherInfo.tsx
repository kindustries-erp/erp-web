import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { CashflowVoucherRecord } from "../../../domain/types/cashflowVoucher.types";
import { CashflowStatusBadge } from "../cashflow-status-badge";

export interface CashflowVoucherInfoProps {
  record: CashflowVoucherRecord;
  /** Mã phiếu dịch vụ (nếu có) hiển thị ở dòng "Phiếu dịch vụ". */
  caseCode?: string | null;
  /** Chỗ module gắn cảnh báo nghi nhập sai. */
  warningSlot?: React.ReactNode;
  /** Nhãn hiển thị của nội dung phiếu (module cấp); không truyền thì hiện đúng chuỗi đã lưu. */
  formatContent?: (value: string | null | undefined) => string;
}

const k = (key: string) => `v2.cashflowVouchers.${key}`;
const dmy = (iso: string) => iso.slice(0, 10).split("-").reverse().join("/");

/** Thông tin phiếu ở chế độ xem: lưới nhãn / giá trị, 1 cột trên mobile, 2 cột từ sm. */
export const CashflowVoucherInfo: React.FC<CashflowVoucherInfoProps> = ({
  record: r,
  caseCode,
  warningSlot,
  formatContent,
}) => {
  const { t } = useV2Translation();
  const rows: [string, React.ReactNode][] = [
    ["voucherCode", r.voucherCode],
    ["voucherType", t(k(`type.${r.voucherType}`), r.voucherType)],
    [
      "status",
      <CashflowStatusBadge status={r.status} voucherType={r.voucherType} />,
    ],
    ["transDate", dmy(r.transDate)],
    [
      r.voucherType === "RECEIPT" ? "receipt" : "payment",
      <V2Text as="span" weight="semibold">
        {formatAmount(r.amount)}
      </V2Text>,
    ],
    ["paymentMethod", r.paymentMethod],
    [
      "paymentContent",
      formatContent ? formatContent(r.paymentContent) : r.paymentContent,
    ],
    ["case", caseCode ?? (r.caseId ? "—" : null)],
    ["licensePlate", r.licensePlate],
    ["partnerName", r.partnerName],
    ["payerType", r.voucherType === "RECEIPT" ? r.payerType : null],
    ["source", t(k(`source.${r.source}`), r.source)],
    ["note", r.note],
  ];

  return (
    <div className="flex flex-col gap-3" data-testid="cashflow-voucher-info">
      {warningSlot}
      <div className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
        {rows.map(([key, value]) => (
          <div key={key} className="flex flex-col gap-0.5">
            <V2Text as="span" variant="caption" color="muted">
              {t(k(`fields.${key}`))}
            </V2Text>
            <V2Text as="div">{value || "—"}</V2Text>
          </div>
        ))}
      </div>
    </div>
  );
};
