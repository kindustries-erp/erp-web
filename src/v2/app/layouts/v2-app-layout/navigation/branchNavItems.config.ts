import {
  Banknote,
  ShieldCheck,
  CalendarCheck,
  Armchair,
  FileText,
  ReceiptText,
  Scale,
  ShoppingCart,
  UserSquare2,
  Wallet,
} from "lucide-react";
import { FINANCIAL_STATEMENTS_RESOURCES } from "@/v2/app/branch-scope/v2BranchScopedPages.config";
import type { V2SidebarItem } from "@/v2/shared/components/organisms/v2-sidebar";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { V2_BRANCH_UNIT } from "@/v2/shared/utils/v2BranchUnits";
import { buildV2BranchNavId } from "@/v2/shared/types/v2-nav.type";
import type { V2PermissionRequirement } from "@/v2/shared/utils/v2PermissionCheck";
import type { V2ShellNavItemDef } from "./v2ShellNavigation.type";

/** Khóa nhóm Đào Trí; chi nhánh của nhóm chọn ở Thiết lập > Chi nhánh. */
export const DAO_TRI_BRANCH = V2_BRANCH_UNIT.DAO_TRI;

const read = (collection: V2ErpResource) => ({
  collection,
  action: V2ErpAction.READ,
});

/** Khóa nhóm Garage; cùng chi nhánh với chứng từ garage của API. */
export const GARAGE_BRANCH = V2_BRANCH_UNIT.GARAGE;

/** Báo cáo tài chính mở khi có quyền nhật ký, hoặc sao kê / sổ quỹ (chỉ thấy B03). */
export const FINANCIAL_STATEMENTS_READ: V2PermissionRequirement =
  FINANCIAL_STATEMENTS_RESOURCES.map(read);

const branchItem =
  (branch: string) =>
  (
    page: string,
    labelKey: string,
    fallback: string,
    icon: V2SidebarItem["icon"],
    permission: V2PermissionRequirement,
  ): V2ShellNavItemDef => ({
    id: buildV2BranchNavId(branch, page),
    labelKey,
    fallback,
    icon,
    href: `/${page}?branch=${branch}`,
    isV2: true,
    permission,
  });

export interface BranchNavItems {
  procurement: V2ShellNavItemDef;
  money: V2ShellNavItemDef[];
  books: V2ShellNavItemDef[];
  employees: V2ShellNavItemDef;
  attendance: V2ShellNavItemDef;
  payroll: V2ShellNavItemDef;
  insurance: V2ShellNavItemDef;
}

/**
 * Trang dùng chung bảng với kế toán tổng, mở kèm chi nhánh của nhóm: nhập ở đây thì kế toán tổng
 * thấy, kế toán tổng nhập có gán chi nhánh đó thì ở đây cũng thấy.
 * Công nợ mở bản V2 (`invoice-debts-finance`); trang V1 `/invoice-debts` của kế toán tổng không gửi chi nhánh.
 * Chia sẵn theo nhóm con chung của menu.
 */
const branchItems = (branch: string): BranchNavItems => {
  const item = branchItem(branch);
  return {
    procurement: item(
      "procurement-orders-erp",
      "v2.nav.items.procurementOrdersErp",
      "Đơn mua chung",
      ShoppingCart,
      read(V2ErpResource.PROCUREMENT_ORDERS),
    ),
    money: [
      item(
        "cashflow-management",
        "v2.nav.items.cashflowManagement",
        "Sao kê & sổ quỹ",
        Wallet,
        [
          read(V2ErpResource.BANK_STATEMENTS),
          read(V2ErpResource.CASH_STATEMENTS),
        ],
      ),
      item(
        "invoices-finance",
        "v2.nav.items.branchInvoices",
        "Hóa đơn",
        ReceiptText,
        read(V2ErpResource.INVOICES),
      ),
      item(
        "invoice-debts-finance",
        "v2.nav.items.branchDebts",
        "Công nợ",
        Scale,
        [read(V2ErpResource.INVOICE_DEBTS), read(V2ErpResource.INVOICES)],
      ),
    ],
    books: [
      item(
        "journal-entries-finance",
        "v2.nav.items.branchJournal",
        "Nhật ký chung",
        FileText,
        read(V2ErpResource.JOURNAL_ENTRIES),
      ),
      item(
        "financial-statements-finance",
        "v2.nav.items.branchFinancialStatements",
        "Báo cáo tài chính",
        FileText,
        FINANCIAL_STATEMENTS_READ,
      ),
      item(
        "fixed-assets-finance",
        "v2.nav.items.fixedAssets",
        "Tài sản & công cụ dụng cụ",
        Armchair,
        read(V2ErpResource.FIXED_ASSETS),
      ),
    ],
    employees: item(
      "employees-management",
      "v2.nav.items.erpEmployees",
      "Nhân sự",
      UserSquare2,
      read(V2ErpResource.EMPLOYEES),
    ),
    attendance: item(
      "attendance-management",
      "v2.nav.items.attendance",
      "Chấm công",
      CalendarCheck,
      read(V2ErpResource.ATTENDANCE),
    ),
    payroll: item(
      "payroll-finance",
      "v2.nav.items.payroll",
      "Tính lương",
      Banknote,
      read(V2ErpResource.PAYROLL),
    ),
    insurance: item(
      "social-insurance-finance",
      "v2.nav.items.socialInsurance",
      "Bảo hiểm xã hội",
      ShieldCheck,
      read(V2ErpResource.SOCIAL_INSURANCE),
    ),
  };
};

export const DAO_TRI_BRANCH_NAV = branchItems(DAO_TRI_BRANCH);

const garageItems = branchItems(GARAGE_BRANCH);

/** Garage: công nợ sổ cái đã là tab "Đối chiếu sổ cái" của Thu chi & công nợ, chỉ giữ mục riêng cho người không mở được trang đó. */
export const GARAGE_BRANCH_NAV: BranchNavItems = {
  ...garageItems,
  money: garageItems.money.map((def) =>
    def.id === buildV2BranchNavId(GARAGE_BRANCH, "invoice-debts-finance")
      ? { ...def, hiddenWhen: read(V2ErpResource.GARAGE_CASHFLOW) }
      : def,
  ),
};
