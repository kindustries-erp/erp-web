import * as React from "react";
import {
  DrawerSection,
  V2DrawerRowList,
  type DrawerRowConfig,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../locales/invoices.locale";
import type { InvoiceRow } from "../../../domain/invoice.types";
import { formatInvoiceMoney } from "../../../domain/invoiceLookup.rule";
import { isCountedInvoice } from "../../../domain/rules/invoiceAmount.rule";
import {
  formatSignedAmount,
  matchedOriginalOf,
  resolveInvoiceDebt,
} from "../../../domain/rules/invoiceDebt.rule";

const K = "v2.invoices.relation";
const C = "v2.invoices.columns";

/**
 * Khối số tiền của hóa đơn gốc: tổng, từng hóa đơn điều chỉnh đã ghép, sau điều chỉnh, đã thu/chi và còn lại
 * hoặc thu vượt. Hóa đơn điều chỉnh đã ghép và hóa đơn hết hiệu lực không có công nợ riêng nên không hiện.
 */
export const InvoiceAmountSection: React.FC<{ invoice: InvoiceRow }> = ({
  invoice,
}) => {
  const { t } = useV2Translation();
  if (!isCountedInvoice(invoice) || matchedOriginalOf(invoice)) return null;

  const debt = resolveInvoiceDebt(invoice);
  const adjustments = (invoice.relations ?? []).filter(
    (item) => item.role === "ADJUSTED_BY" && item.matchId,
  );
  const adjusted = adjustments.length > 0 || debt.adjustment !== 0;
  const strong = {
    labelClassName: "font-semibold",
    valueClassName: "font-semibold",
  };

  const rows: DrawerRowConfig[] = [
    {
      key: "total",
      label: adjusted
        ? t(`${K}.originalAmount`, "Tổng HĐ gốc")
        : t(`${C}.totalAmount`, "Tổng tiền"),
      value: formatInvoiceMoney(debt.total),
    },
    ...adjustments.map((item) => ({
      key: `adjustment-${item.matchId}`,
      label: t(`${K}.adjustingInvoice`, { no: item.invoiceNo }),
      value: `${formatSignedAmount(item.totalAmount ?? 0)} ₫`,
    })),
    {
      key: "effective",
      label: t(`${C}.effectiveAmount`, "Sau điều chỉnh"),
      value: formatInvoiceMoney(debt.effective),
      hidden: !adjusted,
      ...strong,
    },
    {
      key: "paid",
      label: t(`${C}.netOffAmount`, "Đã thu/chi"),
      value: formatInvoiceMoney(debt.paid),
    },
    debt.overpaid > 0
      ? {
          key: "overpaid",
          label: t(`${C}.overpaidAmount`, "Thu/chi vượt"),
          value: formatInvoiceMoney(debt.overpaid),
          labelClassName: "font-semibold",
          valueClassName: "font-semibold text-warning",
        }
      : {
          key: "remaining",
          label: t(`${C}.remainingAmount`, "Còn lại"),
          value: formatInvoiceMoney(debt.remaining),
          ...strong,
        },
  ];

  return (
    <DrawerSection title={t(`${K}.amountTitle`, "Giá trị & công nợ")}>
      <div data-testid="invoice-amounts">
        <V2DrawerRowList rows={rows} />
      </div>
    </DrawerSection>
  );
};
InvoiceAmountSection.displayName = "InvoiceAmountSection";
