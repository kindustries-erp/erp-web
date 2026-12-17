import { DebtAgingBadge, type DebtHorizonCaseRow } from "@/v2/core/debts";
import { V2Text, type V2Column } from "@/v2/shared/components";
import { V2TableDateCell } from "@/v2/shared/components/atoms/v2-table-date-cell";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";

type Translate = (key: string, fallback?: string) => string;

const text = (v: string | null) => (
  <V2Text as="span" truncate>
    {v || "—"}
  </V2Text>
);
const money = (key: "totalAmount" | "paidAmount" | "balanceAmount") => ({
  align: TableColumnAlign.RIGHT,
  size: 140,
  cell: (row: DebtHorizonCaseRow) => (
    <V2Text as="span" weight={key === "balanceAmount" ? "semibold" : undefined}>
      {formatAmount(row[key])}
    </V2Text>
  ),
});

/** Cột danh sách phiếu theo mốc. API chỉ sắp theo một cột, không lọc theo cột, nên không có header filter. */
export const buildDebtHorizonColumns = (
  t: Translate,
): V2Column<DebtHorizonCaseRow>[] => {
  const f = (k: string, fb: string) => t(`v2.debts.fields.${k}`, fb);
  return [
    {
      key: "soChungTu",
      label: f("caseCode", "Số phiếu"),
      size: 140,
      mobileSlot: "title",
      cell: (r) => text(r.soChungTu),
    },
    {
      key: "bienSoXe",
      label: f("licensePlates", "Biển số"),
      size: 120,
      mobileSlot: "subtitle",
      cell: (r) => text(r.bienSoXe),
    },
    {
      key: "customerName",
      label: f("customerNames", "Khách hàng"),
      size: 200,
      mobileSlot: "hidden",
      cell: (r) => text(r.customerName),
    },
    {
      key: "completionDate",
      label: f("completionDate", "Ngày tính nợ"),
      size: 120,
      mobileSlot: "hidden",
      cell: (r) => <V2TableDateCell date={r.completionDate} />,
    },
    {
      key: "totalAmount",
      label: f("totalAmount", "Phát sinh"),
      mobileSlot: "hidden",
      ...money("totalAmount"),
    },
    {
      key: "paidAmount",
      label: f("paidAmount", "Đã thanh toán"),
      mobileSlot: "hidden",
      ...money("paidAmount"),
    },
    {
      key: "balanceAmount",
      label: f("balanceAmount", "Còn nợ"),
      mobileSlot: "meta",
      ...money("balanceAmount"),
    },
    {
      key: "agingDays",
      label: f("agingDays", "Tuổi nợ (ngày)"),
      size: 110,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "badge",
      cell: (r) => <DebtAgingBadge days={r.agingDays} />,
    },
  ];
};
