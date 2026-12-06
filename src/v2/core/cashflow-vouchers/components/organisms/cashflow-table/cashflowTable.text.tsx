import { garageVoucherContentLabel } from "@/v2/core/cases-garage";
import { V2TableText, V2Text, type V2Column } from "@/v2/shared/components";
import { headerFilter } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2HeaderFilterBuilder";
import type { CashflowVoucherRecord } from "../../../domain/types/cashflowVoucher.types";

type Translate = (key: string, fallback?: string) => string;

const k = (key: string) => `v2.cashflowVouchers.${key}`;

type TextKey =
  | "paymentMethod"
  | "paymentContent"
  | "licensePlate"
  | "partnerName"
  | "payerType"
  | "note";

const textColumn = (
  t: Translate,
  key: TextKey,
  size: number,
  mobileSlot: V2Column<CashflowVoucherRecord>["mobileSlot"] = "hidden",
): V2Column<CashflowVoucherRecord> => ({
  key,
  ...headerFilter(t(k(`fields.${key}`), key), { showBlankOption: true }),
  size,
  mobileSlot,
  cell: (row) => <V2TableText text={row[key] ?? ""} tooltip />,
});

/** Cột nội dung hiện nhãn đầy đủ; lọc và sắp xếp vẫn theo chuỗi đã lưu. */
const contentColumn = (t: Translate): V2Column<CashflowVoucherRecord> => ({
  ...textColumn(t, "paymentContent", 200),
  cell: (row) => (
    <V2TableText
      text={garageVoucherContentLabel(t, row.paymentContent)}
      tooltip
    />
  ),
});

/** Cột chữ: hình thức, nội dung, biển số, đối tượng, bên trả, ghi chú, nguồn. */
export const buildCashflowTextColumns = (
  t: Translate,
): V2Column<CashflowVoucherRecord>[] => [
  textColumn(t, "paymentMethod", 120),
  contentColumn(t),
  textColumn(t, "licensePlate", 110, "meta"),
  textColumn(t, "partnerName", 180),
  textColumn(t, "payerType", 110),
  textColumn(t, "note", 200),
  {
    key: "source",
    ...headerFilter.select(
      t(k("fields.source"), "Nguồn"),
      ["LEGACY", "MANUAL", "NATIVE"].map((v) => ({
        value: v,
        label: t(k(`source.${v}`), v),
      })),
    ),
    size: 100,
    mobileSlot: "hidden",
    cell: (row) => (
      <V2Text as="span">{t(k(`source.${row.source}`), row.source)}</V2Text>
    ),
  },
];
