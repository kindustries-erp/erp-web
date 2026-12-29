import { GARAGE_DEBTS_ID } from "./pageTabs.data";
import type { SectionProcessDef } from "./sectionProcess.type";

/**
 * Quy trình con của đơn vị Garage (chi nhánh Phổ Quang), chia hàng theo phòng ban của đơn vị.
 * Thêm hoặc bỏ mục trong `sec-garage` của `V2_SHELL_SECTIONS` thì sửa ở đây;
 * `unitProcesses.spec.ts` báo lỗi khi lệch.
 */
export const GARAGE_PROCESS: SectionProcessDef = {
  group: "garage",
  sectionId: "sec-garage",
  titleKey: "v2.home.company.org.units.garage.lane",
  departments: ["service", "purchasing", "inventory", "finance", "care"],
  steps: [
    {
      id: "reception",
      status: "available",
      cards: [
        { id: "cases-garage", tab: "receptions", department: "service" },
        { id: "cases-garage", tab: "cases", department: "service" },
      ],
    },
    {
      id: "supply",
      status: "available",
      cards: [
        { id: "garage-procurement", tab: "requests", department: "purchasing" },
        { id: "garage-procurement", tab: "orders", department: "purchasing" },
        { id: "garage-stock-vouchers", department: "inventory" },
      ],
    },
    {
      id: "repair",
      status: "available",
      cards: [
        { id: "cases-garage", tab: "workshop", department: "service" },
        { id: "garage-stock-balances", department: "inventory" },
        {
          id: "garage-stock-balances",
          tab: "invoice-stock",
          department: "inventory",
        },
      ],
    },
    {
      id: "payment",
      status: "available",
      cards: [
        { id: "cashflow-garage", tab: "vouchers", department: "finance" },
        { id: "cashflow-garage", tab: "receivable", department: "finance" },
        { id: "cashflow-garage", tab: "payable", department: "finance" },
        { id: "garage-opex", department: "finance" },
      ],
    },
    {
      id: "care",
      status: "available",
      cards: [
        { id: "garage-customer-care", tab: "settings", department: "care" },
        { id: "garage-customer-care", tab: "messages", department: "care" },
        { id: "garage-customer-care", tab: "feedbacks", department: "care" },
        { id: "garage-customer-care", tab: "report", department: "care" },
      ],
    },
    {
      id: "handover",
      status: "available",
      cards: [
        { id: "erp-invoices", v2Id: "invoices-finance", department: "finance" },
        { id: GARAGE_DEBTS_ID, tab: "receivable", department: "finance" },
        { id: GARAGE_DEBTS_ID, tab: "payable", department: "finance" },
      ],
    },
  ],
  setup: [
    { id: "garage-customer-profiles" },
    { id: "garage-items" },
    { id: "vehicle-check-settings" },
  ],
  legacy: [
    { id: "garage-cases-legacy" },
    { id: "garage-cashflow-legacy" },
    { id: "garage-debts-legacy" },
    { id: "garage-opex-legacy" },
  ],
};
