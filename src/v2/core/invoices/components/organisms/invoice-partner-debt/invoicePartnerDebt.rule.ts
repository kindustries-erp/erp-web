import type { InvoiceDirection } from "../../../domain/invoice.types";
import type { InvoiceTranslateFn } from "../invoice-table/invoiceShape.columns";

/** Nhãn theo chiều: bán ra là thu, mua vào là trả. Khóa dịch là `<name>Out` / `<name>In`. */
export const directionLabel =
  (t: InvoiceTranslateFn, direction: InvoiceDirection) =>
  (name: string, out: string, inn: string): string =>
    direction === "OUT"
      ? t(`v2.invoices.partnerDebt.${name}Out`, out)
      : t(`v2.invoices.partnerDebt.${name}In`, inn);

export const formatDebtRate = (rate?: number | null): string =>
  rate == null
    ? "—"
    : `${rate.toLocaleString("vi-VN", { maximumFractionDigits: 1 })}%`;

/** `2026-12` → `12/2026` */
export const toMonthLabel = (month: string): string =>
  month.split("-").reverse().join("/");
