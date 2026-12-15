import {
  V2DrawerFieldGrid,
  V2DrawerRowList,
  V2Stack,
  V2Text,
  type DrawerRowConfig,
  type V2DrawerFieldItem,
} from "@/v2/shared/components";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";
import type { GarageCaseInvoicePartyTotals } from "../garageCaseEntryInvoice.helper";

export interface GarageCaseEntryInvoiceCardProps {
  title: string;
  fields: V2DrawerFieldItem[];
  totals: GarageCaseInvoicePartyTotals;
  t: (key: string, fallback: string) => string;
  extraRows?: DrawerRowConfig[];
}

/** Khối thông tin xuất hóa đơn cho một bên (Khách hàng hoặc Bảo hiểm). */
export function GarageCaseEntryInvoiceCard({
  title,
  fields,
  totals,
  t,
  extraRows = [],
}: GarageCaseEntryInvoiceCardProps) {
  return (
    <V2Stack
      gap="sm"
      className="min-w-0 rounded-lg border border-border-light bg-surface p-3"
    >
      <V2Text variant="caption" weight="bold">
        {title}
      </V2Text>
      <V2DrawerFieldGrid columns={1} fields={fields} />
      <V2DrawerRowList
        rows={[
          {
            key: "preTax",
            label: t(
              "v2.garageCaseEntry.invoicePreTax",
              "Thành tiền trước thuế",
            ),
            value: formatFullCurrency(totals.preTax),
          },
          {
            key: "tax",
            label: t("v2.garageCaseEntry.invoiceTax", "+ Tiền thuế"),
            value: formatFullCurrency(totals.tax),
          },
          {
            key: "afterTax",
            label: t(
              "v2.garageCaseEntry.invoiceAfterTax",
              "= Thành tiền sau thuế",
            ),
            value: formatFullCurrency(totals.afterTax),
            valueClassName: "font-semibold",
          },
          ...extraRows,
        ]}
      />
    </V2Stack>
  );
}
