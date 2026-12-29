import {
  V2Badge,
  V2PaymentProgressCell,
  V2Stack,
  V2Text,
  type V2Column,
} from "@/v2/shared/components";
import { headerFilter } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2HeaderFilterBuilder";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import {
  DEBT_INVOICE_STATUSES,
  type DebtAmounts,
  type DebtDirection,
  type DebtInvoiceStatus,
} from "../../../domain/types/debtGroup.types";
import type { DebtTranslate } from "./debtTable.amounts";

const K = "v2.debts.invoice";

const muted = (text: string) => (
  <V2Text as="span" variant="caption" color="muted">
    {text}
  </V2Text>
);

/** Phải trả chỉ còn vật tư kho thì không theo dõi hóa đơn ở đây: hóa đơn nằm ở đơn mua. */
const isStockOnly = (row: DebtAmounts, direction: DebtDirection) =>
  direction === "PAYABLE" &&
  row.invoiceStatus === "NOT_REQUIRED" &&
  row.supplierTotal > 0;

/** Ô Hóa đơn: số còn thiếu, đã có trên tổng cần, và tình trạng. */
function InvoiceCell({
  t,
  row,
  direction,
}: {
  t: DebtTranslate;
  row: DebtAmounts;
  direction: DebtDirection;
}) {
  const status = row.invoiceStatus;
  if (!status) return muted("—");
  const label = t(`${K}.status.${status}`, status);
  if (status === "NOT_REQUIRED") {
    return muted(
      isStockOnly(row, direction)
        ? t(`${K}.stockHint`, "Theo dõi ở đơn mua")
        : label,
    );
  }
  return (
    <V2Stack className="w-full items-end gap-0.5">
      <V2PaymentProgressCell
        total={row.invoiceRequired}
        paid={row.invoicedAmount ?? 0}
        balance={row.invoiceMissing}
        paidLabel={t(`${K}.has`, "Đã có")}
      />
      {status === "REVIEW" ? (
        <V2Badge variant="warning" size="xs">
          {label}
        </V2Badge>
      ) : status === "FULL" ? null : (
        muted(label)
      )}
    </V2Stack>
  );
}

/** Cột Hóa đơn: lọc theo tình trạng, dòng tổng là số còn thiếu. */
export function debtInvoiceColumn<T extends DebtAmounts>(
  t: DebtTranslate,
  direction: DebtDirection,
): V2Column<T> {
  return {
    key: "invoiceStatus",
    ...headerFilter.select(
      t(`${K}.column`, "Hóa đơn"),
      DEBT_INVOICE_STATUSES.map((value: DebtInvoiceStatus) => ({
        value,
        label: t(`${K}.status.${value}`, value),
      })),
    ),
    size: 170,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "meta",
    summary: {
      variant: "amount",
      apiKey: "invoiceMissing",
      accessor: (row) => row.invoiceMissing,
      metricTitle: t(`${K}.missing`, "Còn thiếu hóa đơn"),
    },
    cell: (row) => <InvoiceCell t={t} row={row} direction={direction} />,
  };
}

/** Chèn cột Hóa đơn ngay sau cột còn nợ; không được xem hóa đơn thì giữ nguyên. */
export function withDebtInvoiceColumn<T extends DebtAmounts>(
  columns: V2Column<T>[],
  t: DebtTranslate,
  direction: DebtDirection,
  visible: boolean | undefined,
): V2Column<T>[] {
  if (!visible) return columns;
  const at = columns.findIndex((column) => column.key === "balanceAmount") + 1;
  return [
    ...columns.slice(0, at),
    debtInvoiceColumn<T>(t, direction),
    ...columns.slice(at),
  ];
}
