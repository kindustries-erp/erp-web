import { DAO_TRI_DEBTS_ID } from "./pageTabs.data";
import type { SectionProcessDef } from "./sectionProcess.type";

/** Quy trình con của đơn vị VinFast (chi nhánh Đào Trí): sổ phụ tùng, hóa đơn và công nợ theo sổ cái. */
export const VINFAST_PROCESS: SectionProcessDef = {
  group: "vinfast",
  sectionId: "sec-vinfast",
  titleKey: "v2.home.company.org.units.vinfast.lane",
  departments: ["parts", "finance"],
  steps: [
    {
      id: "parts",
      status: "available",
      cards: [
        { id: "vinfast-parts-stock", tab: "oto", department: "parts" },
        { id: "vinfast-parts-stock", tab: "xemay", department: "parts" },
      ],
    },
    {
      id: "handover",
      status: "available",
      cards: [
        { id: "erp-invoices", v2Id: "invoices-finance", department: "finance" },
        { id: DAO_TRI_DEBTS_ID, tab: "receivable", department: "finance" },
        { id: DAO_TRI_DEBTS_ID, tab: "payable", department: "finance" },
      ],
    },
  ],
  setup: [],
  legacy: [],
};

/**
 * Quy trình con của chi nhánh Lê Văn Lương: chỉ có bán hàng (không xuất hóa đơn) và nhân sự,
 * dùng chung trang với công ty nên không có nhóm menu riêng.
 */
export const LVL_PROCESS: SectionProcessDef = {
  group: "lvl",
  titleKey: "v2.home.company.org.units.lvl.lane",
  departments: ["sales", "hr"],
  steps: [
    {
      id: "customers",
      status: "available",
      cards: [
        { id: "erp-customers", v2Id: "customers-v2", department: "sales" },
        { id: "employees-management", department: "hr" },
      ],
    },
    {
      id: "sales",
      status: "available",
      cards: [{ id: "erp-sales-orders", department: "sales" }],
    },
  ],
  setup: [],
  legacy: [],
};
