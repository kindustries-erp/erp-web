import { accountLabel, accountOptions } from "@/v2/shared/utils/v2AccountLabel";
import type { InvoiceDirection } from "../invoice.types";

/** Phân loại của hóa đơn, máy chủ suy từ tài khoản của mục đích. */
export const INVOICE_PURPOSE_GROUPS = [
  "GOODS",
  "TOOLS",
  "ASSET",
  "COGS",
  "EXPENSE",
  "REVENUE",
  "OTHER_INCOME",
  "OTHER",
] as const;
export type InvoicePurposeGroup = (typeof INVOICE_PURPOSE_GROUPS)[number];

/** Mục đích hóa đơn kèm tài khoản theo quy tắc hạch toán. */
export interface InvoicePurpose {
  id: string;
  code: string;
  name: string;
  nameEn: string | null;
  /** Đã ngừng dùng: chỉ hiện tên trên hóa đơn cũ. */
  isActive: boolean;
  /** Chiều dùng được: IN là hóa đơn mua, OUT là hóa đơn bán. Trống là chưa khai, dùng được mọi chiều. */
  accounts: {
    direction: InvoiceDirection;
    accountCode: string;
    accountName: string;
    group: InvoicePurposeGroup;
  }[];
}

export const invoicePurposeGroupKey = (group: InvoicePurposeGroup) =>
  `v2.invoices.purposeGroups.${group}`;

export const invoicePurposeAccount = (
  purpose: InvoicePurpose | undefined,
  direction: InvoiceDirection,
) => purpose?.accounts.find((a) => a.direction === direction);

const nameOf = ({ name, nameEn }: InvoicePurpose, locale: string) =>
  (locale === "en" && nameEn) || name;

export const invoicePurposeLabel = (
  purpose: InvoicePurpose,
  direction: InvoiceDirection,
  locale: string,
) =>
  accountLabel(
    invoicePurposeAccount(purpose, direction)?.accountCode,
    nameOf(purpose, locale),
  );

/** Mục đích chọn được cho một chiều hóa đơn, xếp theo tài khoản. Mục đang chọn luôn có mặt dù đã ngừng dùng. */
export function invoicePurposeOptions(
  purposes: readonly InvoicePurpose[],
  direction: InvoiceDirection,
  locale: string,
  undeclared: string,
  current?: string | null,
) {
  return accountOptions(
    purposes
      .filter(
        (p) =>
          p.id === current ||
          (p.isActive &&
            (!p.accounts.length ||
              p.accounts.some((a) => a.direction === direction))),
      )
      .map((p) => ({
        value: p.id,
        name: nameOf(p, locale),
        account: invoicePurposeAccount(p, direction)?.accountCode,
      })),
    undeclared,
  );
}
