import { PageKey, TabInfo, SectionRoot } from "@/shared/types";

/** Trang đã gỡ khỏi shell (gộp vào trang khác hoặc xóa); tab cũ còn trong localStorage sẽ bị bỏ khi khôi phục. */
export const RETIRED_PAGE_KEYS: ReadonlySet<string> = new Set([
  "garage-debts-v2",
  "garage-workshop-progress",
]);

/** PageKey đã đổi tên: tab lưu từ phiên cũ được chuyển sang PageKey mới khi khôi phục. */
export const RENAMED_PAGE_KEYS: Readonly<Record<string, PageKey>> = {
  "personal-spreadsheets": "spreadsheet-personal",
  "invoices-v2": "invoices-finance",
};

export const STATIC_TABS: Partial<Record<PageKey, TabInfo>> = {};

export const SECTION_ROOTS: Partial<Record<PageKey, SectionRoot>> = {
  purchasing: { labelKey: "nav.items.purchasing", group: "purchasing" },
  "inventory-dashboard": {
    labelKey: "nav.items.inventoryDashboard",
    group: "inventory",
  },
  "erp-inventory-stock": {
    labelKey: "nav.items.erpInventoryStock",
    group: "inventory",
  },
  "erp-inventory-tracking": {
    labelKey: "nav.items.erpInventoryTrackingGroup",
    group: "inventory",
  },
  "erp-inventory-tracking-parts": {
    labelKey: "nav.items.erpInventoryTrackingGroup",
    group: "inventory",
  },
  "erp-inventory-tracking-lot": {
    labelKey: "nav.items.erpInventoryTrackingGroup",
    group: "inventory",
  },
  "erp-inventory-tracking-custom": {
    labelKey: "nav.items.erpInventoryTrackingGroup",
    group: "inventory",
  },
  "erp-inventory-vouchers": {
    labelKey: "nav.items.erpInventoryVouchers",
    group: "inventory",
  },
  "mfg-items": { labelKey: "nav.items.mfgItems", group: "manufacturing" },
  "mfg-purchase-orders": {
    labelKey: "nav.items.mfgPo",
    group: "manufacturing",
  },
  "mfg-vehicles": { labelKey: "nav.items.mfgVehicles", group: "manufacturing" },
  "erp-bom": { labelKey: "nav.items.erpBom", group: "manufacturing" },
  "erp-goods-issues": {
    labelKey: "nav.items.erpGoodsIssues",
    group: "inventory",
  },
  "erp-inventory-items": {
    labelKey: "nav.items.erpInventoryItems",
    group: "inventory",
  },
  "erp-inventory-uom": {
    labelKey: "nav.items.erpInventoryUom",
    group: "settings",
  },
  "erp-inventory-item-types": {
    labelKey: "nav.items.erpInventoryItemTypes",
    group: "settings",
  },
  "erp-production": {
    labelKey: "nav.items.erpProduction",
    group: "manufacturing",
  },
  "erp-finished-goods": {
    labelKey: "breadcrumb.erpFinishedGoods",
    group: "manufacturing",
  },
  "erp-sales-orders": {
    labelKey: "nav.items.erpSalesOrders",
    group: "sales",
  },
  "sales-report-dashboard": {
    labelKey: "nav.items.salesReportDashboard",
    group: "sales",
  },
  "erp-customers": {
    labelKey: "nav.items.customers",
    group: "sales",
  },
  "after-sales": {
    labelKey: "nav.items.afterSales",
    group: "sales",
  },
  "erp-suppliers": {
    labelKey: "nav.items.suppliers",
    group: "purchasing",
  },
  "purchasing-report-dashboard": {
    labelKey: "nav.items.purchasingReportDashboard",
    group: "purchasing",
  },
  "journal-entry": {
    labelKey: "nav.items.reportJournal",
    group: "reports",
  },
  "settings-accounts": {
    labelKey: "nav.items.catalogAccounts",
    group: "accounting",
  },
  "posting-rules-finance": {
    labelKey: "nav.items.postingRules",
    group: "accounting",
  },
  "journal-entries-finance": {
    labelKey: "nav.items.journalV2",
    group: "accounting",
  },
  "financial-statements-finance": {
    labelKey: "nav.items.financialStatementsV2",
    group: "accounting",
  },
  "procurement-orders-erp": {
    labelKey: "nav.items.procurementOrdersErp",
    group: "purchasing",
  },
  "fixed-assets-finance": {
    labelKey: "nav.items.fixedAssets",
    group: "accounting",
  },
  "invoice-debts-finance": {
    labelKey: "nav.items.partnerDebts",
    group: "accounting",
  },
  "erp-activity-logs": {
    labelKey: "nav.items.activitylog",
    group: "settings",
  },
  "employees-management": {
    labelKey: "nav.items.erpEmployees",
    group: "hr",
  },
  "attendance-management": {
    labelKey: "nav.items.attendance",
    group: "hr",
  },
  "payroll-finance": {
    labelKey: "nav.items.payroll",
    group: "hr",
  },
  "social-insurance-finance": {
    labelKey: "nav.items.socialInsurance",
    group: "hr",
  },
  "my-payslips": {
    labelKey: "nav.items.myPayslips",
    group: "hr",
  },
  "users-management": {
    labelKey: "nav.items.users",
    group: "settings",
  },
  permission: {
    labelKey: "nav.items.phanquyen",
    group: "settings",
  },
  "erp-permissions-core": {
    labelKey: "nav.items.phanquyen",
    group: "settings",
  },
  "sys-tags": {
    labelKey: "nav.items.sysTags",
    group: "settings",
  },
  "file-attachments": {
    labelKey: "nav.items.attachments",
    group: "settings",
  },
  approvals: {
    labelKey: "nav.items.approvals",
    group: "dashboard",
  },
  "invoice-dashboard": {
    labelKey: "nav.items.invoiceDashboard",
    group: "accounting",
  },
  "erp-invoices-draft": {
    labelKey: "nav.items.erpInvoicesDraft",
    group: "accounting",
  },
  "erp-invoices": {
    labelKey: "nav.items.erpInvoices",
    group: "accounting",
  },
  "erp-invoices-in": {
    labelKey: "nav.items.erpInvoices",
    group: "accounting",
  },
  "erp-invoices-out": {
    labelKey: "nav.items.erpInvoicesOut",
    group: "accounting",
  },
  "invoice-debts": {
    labelKey: "nav.items.partnerDebts",
    group: "accounting",
  },
  "vinfast-parts": {
    labelKey: "nav.items.vinfastParts",
    group: "vinfast",
  },
  "vinfast-parts-dashboard": {
    labelKey: "nav.items.vinfastPartsDashboard",
    group: "vinfast",
  },
  "vinfast-parts-stock": {
    labelKey: "nav.items.vinfastPartsStock",
    group: "vinfast",
  },
  "vinfast-parts-oto-stock": {
    labelKey: "nav.items.vinfastPartsOtoStock",
    group: "vinfast",
  },
  "vinfast-parts-xemay-stock": {
    labelKey: "nav.items.vinfastPartsXemayStock",
    group: "vinfast",
  },
  "settings-branch": {
    labelKey: "thietlap.tabs.chi-nhanh",
    group: "settings",
  },
  "settings-bank": {
    labelKey: "thietlap.tabs.ngan-hang",
    group: "settings",
  },
  "settings-cash-fund": {
    labelKey: "thietlap.tabs.quy",
    group: "settings",
  },
  "custom-fields": {
    labelKey: "nav.items.customFields",
    group: "settings",
  },
  "vat-rate-settings": {
    labelKey: "nav.items.vatRateSettings",
    group: "settings",
  },
  "vehicle-check-settings": {
    labelKey: "nav.items.vehicleCheckSettings",
    group: "settings",
  },
  "bank-statement": {
    labelKey: "bankStatement.bankTitle",
    group: "accounting",
  },
  "cash-statement": {
    labelKey: "bankStatement.cashTitle",
    group: "accounting",
  },
  "email-inbox": { labelKey: "nav.items.emailInbox", group: "system" },
  "cashflow-legacy": {
    labelKey: "nav.items.cashflow",
    group: "accounting",
  },
  loans: {
    labelKey: "nav.items.loans",
    group: "tools",
  },
  "spreadsheet-personal": {
    labelKey: "nav.items.spreadsheetPersonal",
    group: "tools",
  },
  "garage-dashboard": {
    labelKey: "breadcrumb.garageDashboard",
    group: "garage",
  },
  "garage-cases-legacy": {
    labelKey: "breadcrumb.garageCases",
    group: "garage",
  },
  "cases-garage": {
    labelKey: "breadcrumb.garageCases",
    group: "garage",
  },
  "garage-opex-legacy": {
    labelKey: "breadcrumb.garageOpex",
    group: "garage",
  },
  "garage-opex": {
    labelKey: "breadcrumb.garageOpex",
    group: "garage",
  },
  "garage-cashflow-legacy": {
    labelKey: "breadcrumb.garageCashflow",
    group: "garage",
  },
  "garage-customers": {
    labelKey: "breadcrumb.garageDebts",
    group: "garage",
  },
  "garage-partners": {
    labelKey: "breadcrumb.garageDebts",
    group: "garage",
  },
  "garage-debts-legacy": {
    labelKey: "breadcrumb.garageDebts",
    group: "garage",
  },
  "garage-customer-profiles": {
    labelKey: "breadcrumb.garageCustomerProfiles",
    group: "garage",
  },
  "garage-customer-care": {
    labelKey: "breadcrumb.garageCustomerCare",
    group: "garage",
  },
  "cashflow-management": {
    labelKey: "nav.items.cashflowManagement",
    group: "accounting",
  },
  "cashflow-garage": {
    labelKey: "breadcrumb.garageCashflow",
    group: "garage",
  },
  opex: {
    labelKey: "budget:pageTitle",
    group: "accounting",
  },
};

export const BREADCRUMBS: Partial<Record<PageKey, Array<[string, string?]>>> = {
  home: [["nav.items.home"]],
  dashboard: [["breadcrumb.dashboard"]],
  opex: [["nav.items.accounting"], ["budget:pageTitle"]],

  purchasing: [["breadcrumb.purchasing"], ["breadcrumb.purchasingOrders"]],
  "inventory-dashboard": [
    ["breadcrumb.inventory"],
    ["nav.items.inventoryDashboard"],
  ],
  "erp-inventory-stock": [
    ["breadcrumb.inventory"],
    ["breadcrumb.inventoryStock"],
  ],
  "erp-inventory-tracking": [
    ["breadcrumb.inventory"],
    ["nav.items.erpInventoryTrackingGroup"],
  ],
  "erp-inventory-tracking-parts": [
    ["breadcrumb.inventory"],
    ["nav.items.erpInventoryTrackingGroup"],
  ],
  "erp-inventory-tracking-lot": [
    ["breadcrumb.inventory"],
    ["nav.items.erpInventoryTrackingGroup"],
  ],
  "erp-inventory-tracking-custom": [
    ["breadcrumb.inventory"],
    ["nav.items.erpInventoryTrackingGroup"],
  ],
  "erp-inventory-vouchers": [
    ["breadcrumb.inventory"],
    ["breadcrumb.inventoryVouchers"],
  ],
  "mfg-items": [["breadcrumb.manufacturing"], ["breadcrumb.mfgItems"]],
  "mfg-purchase-orders": [["breadcrumb.manufacturing"], ["breadcrumb.mfgPo"]],
  "mfg-vehicles": [["breadcrumb.manufacturing"], ["breadcrumb.mfgVehicles"]],
  "erp-bom": [["breadcrumb.manufacturing"], ["breadcrumb.erpBom"]],
  "erp-production": [
    ["breadcrumb.manufacturing"],
    ["breadcrumb.erpProduction"],
  ],
  "erp-finished-goods": [
    ["breadcrumb.manufacturing"],
    ["breadcrumb.erpFinishedGoods"],
  ],
  "erp-sales-orders": [["breadcrumb.sales"], ["breadcrumb.erpSalesOrders"]],
  "sales-report-dashboard": [
    ["breadcrumb.sales"],
    ["breadcrumb.salesReportDashboard"],
  ],
  "erp-customers": [["breadcrumb.sales"], ["breadcrumb.customers"]],
  "after-sales": [["nav.items.sales"], ["nav.items.afterSales"]],
  "erp-suppliers": [["breadcrumb.purchasing"], ["breadcrumb.suppliers"]],
  "purchasing-report-dashboard": [
    ["breadcrumb.purchasing"],
    ["breadcrumb.purchasingReportDashboard"],
  ],
  "erp-goods-issues": [["breadcrumb.inventory"], ["breadcrumb.erpGoodsIssues"]],
  "erp-inventory-items": [
    ["breadcrumb.inventory"],
    ["breadcrumb.erpInventoryItems"],
  ],
  "erp-inventory-uom": [
    ["breadcrumb.settings"],
    ["breadcrumb.erpInventoryMasters"],
    ["breadcrumb.erpInventoryUom"],
  ],
  "erp-inventory-item-types": [
    ["breadcrumb.settings"],
    ["breadcrumb.erpInventoryMasters"],
    ["breadcrumb.erpInventoryItemTypes"],
  ],
  "erp-activity-logs": [
    ["breadcrumb.settings"],
    ["nav.items.accessControl"],
    ["breadcrumb.activitylog"],
  ],
  "employees-management": [["breadcrumb.hr"], ["breadcrumb.erpEmployees"]],
  "attendance-management": [["breadcrumb.hr"], ["nav.items.attendance"]],
  "payroll-finance": [["breadcrumb.hr"], ["nav.items.payroll"]],
  "social-insurance-finance": [
    ["breadcrumb.hr"],
    ["nav.items.socialInsurance"],
  ],
  "my-payslips": [["breadcrumb.hr"], ["nav.items.myPayslips"]],
  "users-management": [["breadcrumb.settings"], ["breadcrumb.users"]],
  permission: [["breadcrumb.settings"], ["breadcrumb.phanquyen"]],
  "erp-permissions-core": [["breadcrumb.settings"], ["breadcrumb.phanquyen"]],
  "file-attachments": [["breadcrumb.settings"], ["nav.items.attachments"]],
  "invoice-dashboard": [
    ["breadcrumb.accounting"],
    ["nav.items.invoiceDashboard"],
  ],
  "erp-invoices": [["breadcrumb.accounting"], ["nav.items.erpInvoices"]],
  "erp-invoices-in": [["breadcrumb.accounting"], ["breadcrumb.inbound"]],
  "erp-invoices-out": [["breadcrumb.accounting"], ["breadcrumb.outbound"]],
  "erp-invoices-draft": [
    ["breadcrumb.accounting"],
    ["nav.items.erpInvoicesDraft"],
  ],
  "invoice-debts": [["breadcrumb.accounting"], ["nav.items.partnerDebts"]],
  "vinfast-parts": [["breadcrumb.vinfast"], ["nav.items.vinfastParts"]],
  "vinfast-parts-dashboard": [
    ["breadcrumb.vinfast"],
    ["nav.items.vinfastPartsGroup"],
    ["nav.items.vinfastPartsDashboard"],
  ],
  "vinfast-parts-stock": [
    ["breadcrumb.vinfast"],
    ["nav.items.vinfastPartsGroup"],
    ["nav.items.vinfastPartsStock"],
  ],
  "vinfast-parts-oto-stock": [
    ["breadcrumb.vinfast"],
    ["nav.items.vinfastPartsGroup"],
    ["nav.items.vinfastPartsOtoStock"],
  ],
  "vinfast-parts-xemay-stock": [
    ["breadcrumb.vinfast"],
    ["nav.items.vinfastPartsGroup"],
    ["nav.items.vinfastPartsXemayStock"],
  ],
  "journal-entry": [["breadcrumb.accounting"], ["nav.items.reportJournal"]],
  "settings-accounts": [
    ["breadcrumb.accounting"],
    ["nav.items.catalogAccounts"],
  ],
  "posting-rules-finance": [
    ["breadcrumb.accounting"],
    ["nav.items.postingRules"],
  ],
  "journal-entries-finance": [
    ["breadcrumb.accounting"],
    ["nav.items.journalV2"],
  ],
  "financial-statements-finance": [
    ["breadcrumb.accounting"],
    ["nav.items.financialStatementsV2"],
  ],
  "procurement-orders-erp": [
    ["breadcrumb.purchasing"],
    ["nav.items.procurementOrdersErp"],
  ],
  "fixed-assets-finance": [
    ["breadcrumb.accounting"],
    ["nav.items.fixedAssets"],
  ],
  "invoice-debts-finance": [
    ["breadcrumb.accounting"],
    ["nav.items.partnerDebts"],
  ],
  "bank-statement": [
    ["breadcrumb.accounting"],
    ["nav.items.cashflow"],
    ["bankStatement.bankTitle"],
  ],
  "cash-statement": [
    ["breadcrumb.accounting"],
    ["nav.items.cashflow"],
    ["bankStatement.cashTitle"],
  ],
  "email-inbox": [["nav.items.system"], ["nav.items.emailInbox"]],
  "cashflow-legacy": [["breadcrumb.accounting"], ["nav.items.cashflow"]],
  "cashflow-management": [
    ["breadcrumb.accounting"],
    ["nav.items.cashflowManagement"],
  ],
  loans: [["breadcrumb.tools"], ["nav.items.loans"]],
  "spreadsheet-personal": [
    ["breadcrumb.tools"],
    ["nav.items.spreadsheetPersonal"],
  ],
  "settings-branch": [["breadcrumb.settings"], ["thietlap.tabs.chi-nhanh"]],
  "settings-bank": [["breadcrumb.settings"], ["thietlap.tabs.ngan-hang"]],
  "custom-fields": [
    ["breadcrumb.settings"],
    ["breadcrumb.catalog"],
    ["nav.items.customFields"],
  ],
  "vat-rate-settings": [
    ["breadcrumb.settings"],
    ["breadcrumb.catalog"],
    ["nav.items.vatRateSettings"],
  ],
  "vehicle-check-settings": [
    ["breadcrumb.settings"],
    ["breadcrumb.catalog"],
    ["nav.items.vehicleCheckSettings"],
  ],
  "garage-dashboard": [["breadcrumb.garage"], ["breadcrumb.garageDashboard"]],
  "garage-cases-legacy": [["breadcrumb.garage"], ["breadcrumb.garageCases"]],
  "cases-garage": [["breadcrumb.garage"], ["breadcrumb.garageCases"]],
  "garage-opex-legacy": [["breadcrumb.garage"], ["breadcrumb.garageOpex"]],
  "garage-opex": [["breadcrumb.garage"], ["breadcrumb.garageOpex"]],
  "garage-cashflow-legacy": [
    ["breadcrumb.garage"],
    ["breadcrumb.garageCashflow"],
  ],
  "garage-customers": [["breadcrumb.garage"], ["breadcrumb.garageDebts"]],
  "garage-partners": [["breadcrumb.garage"], ["breadcrumb.garageDebts"]],
  "garage-debts-legacy": [["breadcrumb.garage"], ["breadcrumb.garageDebts"]],
  "garage-customer-profiles": [
    ["breadcrumb.garage"],
    ["breadcrumb.garageCustomerProfiles"],
  ],
  "garage-customer-care": [
    ["breadcrumb.garage"],
    ["breadcrumb.garageCustomerCare"],
  ],
  "cashflow-garage": [["breadcrumb.garage"], ["breadcrumb.garageCashflow"]],
};

export const DUPLICATABLE_PAGES = new Set<PageKey>([
  "erp-invoices",
  "erp-invoices-in",
  "erp-invoices-out",
]);
