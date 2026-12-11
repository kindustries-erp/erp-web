import { V2TableText, V2Text, type V2Column } from "@/v2/shared/components";
import { headerFilter } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2HeaderFilterBuilder";
import type { CashflowVoucherRecord } from "../../../domain/types/cashflowVoucher.types";

type Translate = (key: string, fallback?: string) => string;

const k = (key: string) => `v2.cashflowVouchers.${key}`;

type TextKey =
  | "paymentMethod"
  | "paymentContent"
  | "caseCode"
  | "licensePlate"
  | "partnerName"
  | "payerType"
  | "note";

const textColumn = (
  t: Translate,
  key: TextKey,
  size: number,
  mobileSlot: V2Column<CashflowVoucherRecord>["mobileSlot"] = "hidden",
  enableCopy = false,
): V2Column<CashflowVoucherRecord> => ({
  key,
  ...headerFilter(t(k(`fields.${key}`), key), { showBlankOption: true }),
  size,
  mobileSlot,
  cell: (row) => (
    <V2TableText text={row[key] ?? ""} tooltip enableCopy={enableCopy} />
  ),
});

/** Hàm đổi nội dung đã lưu thành nhãn hiển thị (module cấp). */
export type CashflowContentFormatter = (
  value: string | null | undefined,
) => string;

/** Cột nội dung hiện nhãn do module cấp; lọc và sắp xếp vẫn theo chuỗi đã lưu. */
const contentColumn = (
  t: Translate,
  formatContent?: CashflowContentFormatter,
): V2Column<CashflowVoucherRecord> => {
  const base = textColumn(t, "paymentContent", 200);
  if (!formatContent) return base;
  return {
    ...base,
    cell: (row) => (
      <V2TableText text={formatContent(row.paymentContent)} tooltip />
    ),
  };
};

/** Cột chữ: hình thức, nội dung, (số phiếu DV), biển số, đối tượng, bên trả, ghi chú, nguồn. */
export const buildCashflowTextColumns = (
  t: Translate,
  formatContent?: CashflowContentFormatter,
  showCaseCode = false,
): V2Column<CashflowVoucherRecord>[] => [
  textColumn(t, "paymentMethod", 120),
  contentColumn(t, formatContent),
  ...(showCaseCode ? [textColumn(t, "caseCode", 140, "hidden", true)] : []),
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
