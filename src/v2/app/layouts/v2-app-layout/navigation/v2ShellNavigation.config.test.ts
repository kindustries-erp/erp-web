import { describe, expect, it } from "vitest";
import {
  lookupV2ModuleKey,
  v2En,
  v2Vi,
  walkV2Dictionary,
} from "@/v2/shared/locales";
import {
  V2_SHELL_SECTIONS,
  type V2ShellNavItemDef,
} from "./v2ShellNavigation.config";

const leaves = (items: V2ShellNavItemDef[]): string[] =>
  items.flatMap((item) => (item.children ? leaves(item.children) : [item.id]));
const groupsOf = (sectionId: string) =>
  V2_SHELL_SECTIONS.find((s) => s.id === sectionId)?.items.map(
    (item) => item.labelKey,
  );

/** Mọi trang có trên menu trước đợt sắp xếp 2026-12-26 (KINDU-6421). Bỏ hẳn một trang thì xóa ở đây. */
const PAGE_IDS = [
  "home",
  "workflow",
  "approvals",
  "admin-dashboard-v2",
  "sales-report-dashboard",
  "erp-sales-orders",
  "erp-customers",
  "customers-v2",
  "after-sales",
  "purchasing-report-dashboard",
  "purchasing",
  "procurement-orders-erp",
  "erp-suppliers",
  "suppliers-v2",
  "inventory-dashboard",
  "erp-inventory-vouchers",
  "erp-inventory-stock",
  "erp-inventory-tracking",
  "erp-bom",
  "erp-production",
  "erp-finished-goods",
  "garage-cases-legacy",
  "cases-garage",
  "garage-customer-profiles",
  "garage-customer-care",
  "cashflow-garage",
  "garage-cashflow-legacy",
  "garage-opex",
  "garage-opex-legacy",
  "garage-debts-legacy",
  "garage-procurement",
  "garage-stock-vouchers",
  "garage-stock-balances",
  "garage-items",
  "vinfast-parts-stock",
  "cashflow-legacy",
  "cashflow-management",
  "erp-invoices",
  "invoices-finance",
  "invoice-debts",
  "opex",
  "settings-accounts",
  "journal-entries-finance",
  "financial-statements-finance",
  "fixed-assets-finance",
  "posting-rules-finance",
  "employees-management",
  "attendance-management",
  "payroll-finance",
  "social-insurance-finance",
  "my-payslips",
  "file-attachments",
  "loans",
  "spreadsheet-personal",
  "email-inbox",
  "users-management",
  "permission",
  "erp-activity-logs",
  "audit-logs-v2",
  "settings-branch",
  "settings-bank",
  "settings-cash-fund",
  "sys-tags",
  "custom-fields",
  "vat-rate-settings",
  "vehicle-check-settings",
  "branch:PQ01:employees-management",
  "branch:PQ01:attendance-management",
  "branch:PQ01:payroll-finance",
  "branch:PQ01:social-insurance-finance",
  "branch:PQ01:invoices-finance",
  "branch:PQ01:invoice-debts-finance",
  "branch:PQ01:cashflow-management",
  "branch:PQ01:journal-entries-finance",
  "branch:PQ01:financial-statements-finance",
  "branch:PQ01:procurement-orders-erp",
  "branch:PQ01:fixed-assets-finance",
  "branch:ĐT02:employees-management",
  "branch:ĐT02:attendance-management",
  "branch:ĐT02:payroll-finance",
  "branch:ĐT02:social-insurance-finance",
  "branch:ĐT02:invoices-finance",
  "branch:ĐT02:invoice-debts-finance",
  "branch:ĐT02:cashflow-management",
  "branch:ĐT02:journal-entries-finance",
  "branch:ĐT02:financial-statements-finance",
  "branch:ĐT02:procurement-orders-erp",
  "branch:ĐT02:fixed-assets-finance",
];

describe("V2_SHELL_SECTIONS", () => {
  it("đủ mọi trang, không trang nào lặp", () => {
    const ids = V2_SHELL_SECTIONS.flatMap((s) => leaves(s.items));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(expect.arrayContaining(PAGE_IDS));
  });

  it("bộ phận công ty đứng trước, đơn vị đứng sau", () => {
    expect(V2_SHELL_SECTIONS.map((s) => s.id)).toEqual([
      "sec-dashboard",
      "sec-sales",
      "sec-purchasing",
      "sec-inventory",
      "sec-manufacturing",
      "sec-accounting",
      "sec-admin",
      "sec-garage",
      "sec-vinfast",
      "sec-personal",
      "sec-settings",
    ]);
  });

  it("Kế toán, Garage và Đào Trí dùng chung nhóm con", () => {
    const money = "v2.nav.items.navGroupMoney";
    const books = "v2.nav.items.navGroupBooks";
    const supply = "v2.nav.items.navGroupSupply";
    const hr = [
      "v2.nav.items.erpEmployees",
      "v2.nav.items.attendance",
      "v2.nav.items.payroll",
      "v2.nav.items.socialInsurance",
    ];
    expect(groupsOf("sec-accounting")).toEqual([
      money,
      books,
      "v2.nav.items.navGroupAccountingSetup",
    ]);
    expect(groupsOf("sec-garage")).toEqual([
      "v2.nav.items.garageGroupService",
      supply,
      money,
      books,
      ...hr,
    ]);
    expect(groupsOf("sec-vinfast")).toEqual([supply, money, books, ...hr]);
  });

  it("nhãn nào cũng có ở cả tiếng Việt và tiếng Anh", () => {
    const keys = (items: V2ShellNavItemDef[]): string[] =>
      items.flatMap((i) => [i.labelKey, ...keys(i.children ?? [])]);
    for (const key of V2_SHELL_SECTIONS.flatMap((s) => keys(s.items))) {
      for (const [dict, locale] of [
        [v2Vi, "vi"],
        [v2En, "en"],
      ] as const)
        expect(
          walkV2Dictionary(dict, key.split(".")) ??
            lookupV2ModuleKey(locale, key),
          `${locale}:${key}`,
        ).toBeTruthy();
    }
  });
});
