import type { SectionProcessDef } from "./sectionProcess.type";

/**
 * Quy trình chi tiết của các phòng ban công ty, mở khi bấm tên cột trên sơ đồ công ty. Thẻ là
 * các trang đang có trong nhóm menu của phòng ban, xếp theo thứ tự làm việc; trang nhiều tab
 * thì mở đúng tab của bước đó. Không gắn `sectionId`: bấm tên nhóm trên thanh bên và trên Trang
 * chủ vẫn như cũ, quy trình này chỉ mở từ tên cột của sơ đồ công ty. Thêm hoặc bỏ mục trong
 * nhóm menu thì sửa ở đây; `departmentProcesses.spec.ts` báo lỗi khi lệch.
 */
export const SALES_PROCESS: SectionProcessDef = {
  group: "sales",
  titleKey: "v2.home.company.org.departments.sales",
  steps: [
    {
      id: "customers",
      status: "available",
      cards: [{ id: "erp-customers", v2Id: "customers-v2" }],
    },
    {
      id: "orders",
      status: "available",
      cards: [{ id: "erp-sales-orders" }],
    },
    {
      id: "invoice",
      status: "available",
      cards: [{ id: "erp-invoices", v2Id: "invoices-finance", tab: "out" }],
    },
    {
      id: "afterSales",
      status: "available",
      cards: [{ id: "after-sales" }],
    },
    {
      id: "report",
      status: "available",
      cards: [{ id: "sales-report-dashboard" }],
    },
  ],
  setup: [],
  legacy: [],
};

export const PURCHASING_PROCESS: SectionProcessDef = {
  group: "purchasing",
  titleKey: "v2.home.company.org.departments.purchasing",
  steps: [
    {
      id: "suppliers",
      status: "available",
      cards: [{ id: "erp-suppliers", v2Id: "suppliers-v2" }],
    },
    {
      id: "orders",
      status: "available",
      cards: [{ id: "purchasing" }, { id: "procurement-orders-erp" }],
    },
    {
      id: "receipt",
      status: "available",
      cards: [{ id: "erp-inventory-vouchers" }],
    },
    {
      id: "invoice",
      status: "available",
      cards: [{ id: "erp-invoices", v2Id: "invoices-finance", tab: "in" }],
    },
    {
      id: "report",
      status: "available",
      cards: [{ id: "purchasing-report-dashboard" }],
    },
  ],
  setup: [],
  legacy: [],
};

export const INVENTORY_PROCESS: SectionProcessDef = {
  group: "inventory",
  titleKey: "v2.home.company.org.departments.inventory",
  steps: [
    {
      id: "vouchers",
      status: "available",
      cards: [{ id: "erp-inventory-vouchers" }],
    },
    {
      id: "stock",
      status: "available",
      cards: [{ id: "erp-inventory-stock" }],
    },
    {
      id: "tracking",
      status: "available",
      cards: [{ id: "erp-inventory-tracking" }],
    },
    {
      id: "report",
      status: "available",
      cards: [{ id: "inventory-dashboard" }],
    },
  ],
  setup: [],
  legacy: [],
};

export const PRODUCTION_PROCESS: SectionProcessDef = {
  group: "production",
  titleKey: "v2.home.company.org.departments.production",
  steps: [
    { id: "bom", status: "available", cards: [{ id: "erp-bom" }] },
    { id: "produce", status: "available", cards: [{ id: "erp-production" }] },
    {
      id: "finished",
      status: "available",
      cards: [{ id: "erp-finished-goods" }],
    },
  ],
  setup: [],
  legacy: [],
};

export const HR_PROCESS: SectionProcessDef = {
  group: "hr",
  titleKey: "v2.home.company.org.departments.hr",
  steps: [
    {
      id: "staff",
      status: "available",
      cards: [
        { id: "employees-management" },
        { id: "attendance-management" },
        { id: "payroll-finance" },
        { id: "social-insurance-finance" },
      ],
    },
    {
      id: "files",
      status: "available",
      cards: [{ id: "file-attachments" }],
    },
  ],
  setup: [],
  legacy: [],
};

export const DEPARTMENT_PROCESSES: readonly SectionProcessDef[] = [
  SALES_PROCESS,
  PURCHASING_PROCESS,
  INVENTORY_PROCESS,
  PRODUCTION_PROCESS,
  HR_PROCESS,
];
