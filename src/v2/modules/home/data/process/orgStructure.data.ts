import type { WorkflowCanvasTone } from "@/v2/core/workflow";

/** Một thẻ trang; `id` là id mục menu (cùng quy tắc `v2Id` với `HomeCardDef`). */
export interface OrgCardDef {
  id: string;
  v2Id?: string;
}

/** Phòng ban của công ty; tên ở `v2.home.company.org.departments.<id>`. */
export interface OrgDepartmentDef {
  id: string;
  tone: WorkflowCanvasTone;
  /** Các nhóm menu do phòng ban này phụ trách. */
  sectionIds: string[];
  /** Phân hệ của phòng ban, theo thứ tự làm việc từ trái sang phải. */
  cards: OrgCardDef[];
}

/** Phòng ban bên trong một đơn vị con, hiện bằng một trang đại diện trên sơ đồ công ty. */
export interface OrgUnitDepartmentDef {
  /** Dùng chung bộ tên với phòng ban công ty (`departments.<id>`). */
  id: string;
  card: OrgCardDef;
  /**
   * Cột phòng ban công ty mà bộ phận này thuộc về trên sơ đồ (id trong `ORG_DEPARTMENTS`).
   * Bỏ trống với bộ phận kế toán của đơn vị: trang của nó gộp vào thẻ sổ ở cột Kế toán.
   */
  column?: string;
  /** Phân hệ tổng của công ty mà trang này là bản riêng của đơn vị (id thẻ trong cột đó). */
  parent?: string;
  /** Ghi chú ngắn trên thẻ, khóa `v2.home.company.org.notes.<note>`. */
  note?: string;
}

/** Một nhóm con trong sổ của đơn vị (thu chi, công nợ…); tên ở `v2.home.company.org.books.<id>`. */
export interface OrgUnitBookDef {
  id: string;
  card: OrgCardDef;
  /** Tab mở sẵn của trang đích (`?tab=`). */
  tab?: string;
}

/**
 * Đơn vị con: vận hành như một công ty con gắn với một chi nhánh, có quy trình riêng và
 * hạch toán riêng rồi cộng vào kế toán công ty. Tên ở `v2.home.company.org.units.<id>`.
 */
export interface OrgUnitDef {
  id: string;
  /** Mã số chi nhánh (`branch_no`) mà đơn vị đang mặc định dùng. */
  branchNo: string;
  tone: WorkflowCanvasTone;
  /** Nhóm menu riêng của đơn vị, nếu có. */
  sectionId?: string;
  /** Giá trị `?group=` của trang quy trình con. */
  processGroup: string;
  departments: OrgUnitDepartmentDef[];
  /** Nhóm con của sổ đơn vị, hiện ở ô giao giữa hàng đơn vị và cột Kế toán. */
  books?: OrgUnitBookDef[];
}

/** Nhóm menu của kế toán công ty: nhận chứng từ của mọi phòng ban và đơn vị. */
export const ORG_ACCOUNTING_SECTION = "sec-accounting";

/** Nhóm menu không thuộc dòng chảy nghiệp vụ nên không cần xếp vào phòng ban nào. */
export const ORG_OUTSIDE_SECTIONS = [
  "sec-dashboard",
  "sec-admin",
  "sec-personal",
  "sec-settings",
] as const;

/** Phòng ban công ty theo mô hình doanh nghiệp lắp ráp, sản xuất. */
export const ORG_DEPARTMENTS: readonly OrgDepartmentDef[] = [
  {
    id: "sales",
    tone: "green",
    sectionIds: ["sec-sales"],
    cards: [
      { id: "erp-customers", v2Id: "customers-v2" },
      { id: "erp-sales-orders" },
      { id: "after-sales" },
    ],
  },
  {
    id: "purchasing",
    tone: "orange",
    sectionIds: ["sec-purchasing"],
    cards: [
      { id: "erp-suppliers", v2Id: "suppliers-v2" },
      { id: "purchasing" },
    ],
  },
  {
    id: "inventory",
    tone: "teal",
    sectionIds: ["sec-inventory"],
    cards: [
      { id: "erp-inventory-vouchers" },
      { id: "erp-inventory-stock" },
      { id: "erp-inventory-tracking" },
    ],
  },
  {
    id: "production",
    tone: "gold",
    sectionIds: ["sec-manufacturing"],
    cards: [
      { id: "erp-bom" },
      { id: "erp-production" },
      { id: "erp-finished-goods" },
    ],
  },
  {
    id: "hr",
    tone: "slate",
    sectionIds: [],
    cards: [{ id: "employees-management" }],
  },
];

/**
 * Đơn vị con hiện có. Thêm chi nhánh mới thì thêm một mục ở đây và một file quy trình
 * trong `SECTION_PROCESSES`; `orgStructure.spec.ts` báo lỗi khi thiếu.
 */
export const ORG_UNITS: readonly OrgUnitDef[] = [
  {
    id: "garage",
    branchNo: "PQ01",
    tone: "rose",
    sectionId: "sec-garage",
    processGroup: "garage",
    departments: [
      {
        id: "service",
        card: { id: "cases-garage" },
        column: "sales",
        parent: "erp-sales-orders",
      },
      {
        id: "purchasing",
        card: { id: "garage-procurement" },
        column: "purchasing",
        parent: "purchasing",
      },
      {
        id: "inventory",
        card: { id: "garage-stock-vouchers" },
        column: "inventory",
        parent: "erp-inventory-vouchers",
      },
      { id: "finance", card: { id: "cashflow-garage" } },
      {
        id: "care",
        card: { id: "garage-customer-care" },
        column: "sales",
        parent: "after-sales",
      },
    ],
    books: [
      { id: "cashflow", card: { id: "cashflow-garage" }, tab: "vouchers" },
      { id: "debts", card: { id: "cashflow-garage" }, tab: "receivable" },
      { id: "opex", card: { id: "cashflow-garage" }, tab: "opex" },
    ],
  },
  {
    id: "vinfast",
    branchNo: "ĐT02",
    tone: "teal",
    sectionId: "sec-vinfast",
    processGroup: "vinfast",
    departments: [
      {
        id: "parts",
        card: { id: "vinfast-parts-stock" },
        column: "inventory",
        parent: "erp-inventory-stock",
      },
    ],
  },
  {
    id: "lvl",
    branchNo: "LVL03",
    tone: "violet",
    processGroup: "lvl",
    departments: [
      {
        id: "sales",
        card: { id: "erp-sales-orders" },
        column: "sales",
        parent: "erp-sales-orders",
        note: "noInvoice",
      },
      {
        id: "hr",
        card: { id: "employees-management" },
        column: "hr",
        parent: "employees-management",
      },
    ],
  },
];

export const findOrgUnit = (id: string): OrgUnitDef | undefined =>
  ORG_UNITS.find((unit) => unit.id === id);

export const findOrgUnitBySection = (
  sectionId: string,
): OrgUnitDef | undefined =>
  ORG_UNITS.find((unit) => unit.sectionId === sectionId);
