import { V2Text, type V2Column } from "@/v2/shared/components";
import { headerFilter } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2HeaderFilterBuilder";
import {
  CashflowKind,
  cashflowKind,
} from "../../../domain/rules/cashflowStatus.rule";
import type { CashflowVoucherRecord } from "../../../domain/types/cashflowVoucher.types";

type Translate = (key: string, fallback?: string) => string;

const k = (key: string) => `v2.cashflowVouchers.${key}`;

/** Dòng chỉ cần loại phiếu và trạng thái. */
export type CashflowKindRow = Pick<
  CashflowVoucherRecord,
  "voucherType" | "status"
>;

export interface CashflowKindColumnOptions {
  /** Khóa lọc/sắp của API: `cashflowKind` (phiếu garage) hoặc `voucherType` (sao kê, sổ quỹ). */
  key: "cashflowKind" | "voucherType";
  /** Các giá trị cho chọn trong bộ lọc. */
  kinds: readonly CashflowKind[];
}

/** Cột Loại: thu xanh, chi đỏ, khoản dự kiến in nghiêng. Dùng chung cho phiếu garage và sao kê / sổ quỹ. */
export const buildCashflowKindColumn = <T extends CashflowKindRow>(
  t: Translate,
  { key, kinds }: CashflowKindColumnOptions,
): V2Column<T> => ({
  key,
  ...headerFilter.select(
    t(k("fields.voucherType"), "Loại"),
    kinds.map((kind) => ({ value: kind, label: t(k(`kind.${kind}`), kind) })),
  ),
  size: 90,
  mobileSlot: "hidden",
  accessor: (row) => cashflowKind(row),
  cell: (row) => {
    const kind = cashflowKind(row);
    const expected =
      kind === CashflowKind.EXPECTED_RECEIPT ||
      kind === CashflowKind.EXPECTED_PAYMENT;
    return (
      <V2Text
        as="span"
        weight={expected ? undefined : "medium"}
        color={row.voucherType === "PAYMENT" ? "destructive" : "success"}
        className={expected ? "italic opacity-80" : undefined}
      >
        {t(k(`kind.${kind}`), kind)}
      </V2Text>
    );
  },
});
