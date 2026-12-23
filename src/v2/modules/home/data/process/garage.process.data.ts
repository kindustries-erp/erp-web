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
      cards: [{ id: "cases-garage", department: "service" }],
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
      cards: [{ id: "garage-stock-balances", department: "inventory" }],
    },
    {
      id: "payment",
      status: "available",
      cards: [
        { id: "cashflow-garage", department: "finance" },
        { id: "garage-opex", department: "finance" },
      ],
    },
    {
      id: "care",
      status: "available",
      cards: [{ id: "garage-customer-care", department: "care" }],
    },
    {
      id: "handover",
      status: "available",
      cards: [
        { id: "erp-invoices", v2Id: "invoices-v2", department: "finance" },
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
