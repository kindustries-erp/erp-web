import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2TableText } from "@/v2/shared/components/molecules/v2-table-text";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { InvoiceDebtPartnerType } from "../../../domain/entities/invoiceDebt";
import type { PendingInvoiceBalance } from "../../../domain/entities/pendingInvoice";

type Translate = (key: string, fallback?: string) => string;

const C = "v2.invoiceDebts.columns";
const K = "v2.invoiceDebts.pendingInvoices";

const isoToVi = (value: string | null) =>
  value ? value.split("-").reverse().join("/") : "—";

export const buildPendingInvoiceColumns = (
  t: Translate,
  partnerType: InvoiceDebtPartnerType,
): V2Column<PendingInvoiceBalance>[] => {
  const amount = (
    key: "balance" | "pendingBalance",
    label: string,
  ): V2Column<PendingInvoiceBalance> => ({
    key,
    label,
    size: 170,
    enableResizing: true,
    align: TableColumnAlign.RIGHT,
    mobileSlot: key === "balance" ? "subtitle" : "meta",
    cell: (row) => (
      <V2Text
        as="span"
        weight={key === "balance" ? "semibold" : undefined}
        color={row[key] < 0 ? "destructive" : undefined}
        className="tabular-nums"
      >
        {formatAmount(row[key])}
      </V2Text>
    ),
  });
  const date = (
    key: "firstEntryDate" | "lastEntryDate",
    label: string,
  ): V2Column<PendingInvoiceBalance> => ({
    key,
    label,
    size: 130,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "meta",
    cell: (row) => isoToVi(row[key]),
  });
  return [
    {
      key: "partnerName",
      label:
        partnerType === "SUPPLIER"
          ? t(`${C}.supplier`, "Nhà cung cấp")
          : t(`${C}.customer`, "Khách hàng"),
      size: 300,
      enableResizing: true,
      mobileSlot: "title",
      cell: (row) => (
        <V2TableText
          text={row.partnerName ?? t(`${C}.unassigned`, "Chưa gắn đối tượng")}
          tooltip
        />
      ),
    },
    {
      key: "taxCode",
      label: t(`${C}.taxCode`, "Mã số thuế"),
      size: 140,
      mobileSlot: "meta",
      cell: (row) =>
        row.taxCode ? <V2TableText text={row.taxCode} enableCopy /> : "—",
    },
    {
      key: "branch",
      label: t(`${K}.branch`, "Chi nhánh"),
      size: 180,
      mobileSlot: "meta",
      cell: (row) => row.branchName ?? row.branchCode ?? "—",
    },
    amount("balance", t(`${K}.balance`, "Còn chờ hóa đơn")),
    amount("pendingBalance", t(`${C}.pendingBalance`, "Chờ duyệt")),
    date("firstEntryDate", t(`${K}.firstEntry`, "Phát sinh đầu")),
    date("lastEntryDate", t(`${K}.lastEntry`, "Phát sinh cuối")),
  ];
};
