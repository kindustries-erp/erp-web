import * as React from "react";
import { V2Badge } from "@/v2/shared/components";
import type { V2BadgeVariantType } from "@/v2/shared/components/atoms/v2-badge/V2Badge.type";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../locales/invoices.locale";
import type { InvoiceRow } from "../../../domain/invoice.types";
import {
  resolveTaxStatusKind,
  type InvoiceTaxStatusKind,
} from "../../../domain/rules/invoiceRelation.rule";

const STATUS: Record<
  InvoiceTaxStatusKind,
  { variant: V2BadgeVariantType; fallback: string }
> = {
  new: { variant: "outline", fallback: "Mới" },
  replacement: { variant: "success", fallback: "Thay thế" },
  adjustmentIncrease: { variant: "success", fallback: "Điều chỉnh tăng" },
  adjustmentDecrease: { variant: "warning", fallback: "Điều chỉnh giảm" },
  adjustmentInfo: { variant: "secondary", fallback: "Điều chỉnh thông tin" },
  replaced: { variant: "destructive", fallback: "Bị thay thế" },
  adjusted: { variant: "warning", fallback: "Bị điều chỉnh" },
  cancelled: { variant: "destructive", fallback: "Đã hủy" },
};

export interface InvoiceTaxStatusBadgeProps {
  invoice: Pick<
    InvoiceRow,
    "taxInvoiceStatus" | "taxTab" | "totalAmount" | "total"
  >;
}

/** Nhãn trạng thái hóa đơn theo cơ quan thuế, phân biệt điều chỉnh tăng, giảm, thông tin. */
export const InvoiceTaxStatusBadge: React.FC<InvoiceTaxStatusBadgeProps> = ({
  invoice,
}) => {
  const { t } = useV2Translation();
  const kind = resolveTaxStatusKind(invoice);
  return (
    <V2Badge variant={STATUS[kind].variant}>
      {t(`v2.invoices.taxStatus.${kind}`, STATUS[kind].fallback)}
    </V2Badge>
  );
};
InvoiceTaxStatusBadge.displayName = "InvoiceTaxStatusBadge";
