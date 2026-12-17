import {
  V2DrawerFieldGrid,
  V2DrawerRowList,
  V2Stack,
  V2Text,
  type DrawerRowConfig,
  type V2DrawerFieldItem,
} from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";
import type { GarageCaseInvoicePartyTotals } from "../garageCaseEntryInvoice.helper";

export interface GarageCaseEntryInvoiceCardProps {
  title: string;
  fields: V2DrawerFieldItem[];
  totals: GarageCaseInvoicePartyTotals;
  t: (key: string, fallback: string) => string;
  extraRows?: DrawerRowConfig[];
  /** Thẻ đứng một mình (không có bên bảo hiểm): trải hết chiều ngang, trường xếp 2 cột. */
  wide?: boolean;
}

/** Khối thông tin xuất hóa đơn cho một bên (Khách hàng hoặc Bảo hiểm). */
export function GarageCaseEntryInvoiceCard({
  title,
  fields,
  totals,
  t,
  extraRows = [],
  wide = false,
}: GarageCaseEntryInvoiceCardProps) {
  return (
    <V2Stack
      gap="sm"
      className={cn(
        "min-w-0 rounded-lg border border-border-light bg-surface p-3",
        wide && "2xl:col-span-2",
      )}
    >
      <V2Text variant="caption" weight="bold">
        {title}
      </V2Text>
      <V2DrawerFieldGrid columns={wide ? 2 : 1} fields={fields} />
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
