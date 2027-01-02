import {
  invoicePurposeAccount,
  invoicePurposeLabel,
  invoicePurposeOptions,
  type InvoicePurpose,
  type InvoicePurposeGroup,
} from "@/v2/core/invoices";
import { accountLabel, accountOptions } from "@/v2/shared/utils/v2AccountLabel";
import type { PurposeAccount } from "./purposeAccount.type";
import type {
  FinanceReconDirection,
  FinanceReconPurpose,
} from "./financeRecon.type";

/** Tài khoản và mục đích hóa đơn, tải riêng với phiên đối soát. Thiếu thì trang vẫn điền được, chỉ không có mã. */
export interface FinanceReconCatalog {
  accounts?: readonly PurposeAccount[];
  invoicePurposes?: readonly InvoicePurpose[];
  locale: string;
  /** Chữ ghi sau mục đích chưa có tài khoản. */
  undeclared: string;
  groupLabel: (group: InvoicePurposeGroup) => string;
}
export const EMPTY_FINANCE_CATALOG: FinanceReconCatalog = {
  locale: "vi",
  undeclared: "",
  groupLabel: (group) => group,
};

/** Tiền thu ứng với hóa đơn bán ra, tiền chi ứng với hóa đơn mua vào. */
const invoiceSide = (direction: FinanceReconDirection) =>
  direction === "IN" ? "OUT" : "IN";

/** Nhãn và lựa chọn của cột Mục đích, tài khoản đứng trước. */
export function createFinancePurposes(
  catalog: FinanceReconCatalog,
  purposes: FinanceReconPurpose[],
) {
  const { accounts, invoicePurposes = [], locale, undeclared } = catalog;
  const byId = new Map(purposes.map((p) => [p.id, p]));
  const invoiceById = new Map(invoicePurposes.map((p) => [p.id, p]));
  const accountOf = new Map(
    accounts?.map((a) => [`${a.purpose}:${a.direction}`, a.accountCode]),
  );
  return {
    get: (id: string | null) => byId.get(id ?? ""),
    label: (id: string | null, direction: FinanceReconDirection) => {
      const purpose = byId.get(id ?? "");
      return purpose
        ? accountLabel(accountOf.get(`${id}:${direction}`), purpose.label)
        : null;
    },
    options: (direction: FinanceReconDirection) =>
      accountOptions(
        purposes
          .filter((p) => p.directions.includes(direction))
          .map((p) => ({
            value: p.id,
            name: p.label,
            account: accountOf.get(`${p.id}:${direction}`),
          })),
        accounts && undeclared,
      ),
    invoiceLabel: (id: string | null, direction: FinanceReconDirection) => {
      const purpose = invoiceById.get(id ?? "");
      return purpose
        ? invoicePurposeLabel(purpose, invoiceSide(direction), locale)
        : null;
    },
    invoiceGroup: (id: string | null, direction: FinanceReconDirection) => {
      const account = invoicePurposeAccount(
        invoiceById.get(id ?? ""),
        invoiceSide(direction),
      );
      return account ? catalog.groupLabel(account.group) : null;
    },
    invoiceOptions: (
      direction: FinanceReconDirection,
      current: string | null,
    ) =>
      invoicePurposeOptions(
        invoicePurposes,
        invoiceSide(direction),
        locale,
        undeclared,
        current,
      ),
  };
}
