import {
  V2_BRANCH_UNIT,
  type V2BranchUnitKey,
} from "@/v2/shared/utils/v2BranchUnits";
import type { WorkflowCanvasTone } from "@/v2/core/workflow";

/** Một thẻ trang; `id` là id mục menu (cùng quy tắc `v2Id` với `HomeCardDef`). */
export interface OrgCardDef {
  id: string;
  v2Id?: string;
  /**
   * Mở trang ở một tab cụ thể: id tab trong `PAGE_TABS` của trang đích. Sơ đồ công ty giữ mỗi
   * trang một thẻ; thẻ tách theo tab nằm ở quy trình chi tiết của phòng ban hoặc đơn vị.
   */
  tabs?: string[];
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
   * Bộ phận ở cột Kế toán đứng dưới thẻ sổ của đơn vị và hạch toán qua thẻ sổ đó.
   */
  column: string;
  /** Phân hệ tổng của công ty mà trang này là bản riêng của đơn vị (id thẻ trong cột đó). */
  parent?: string;
  /** Ghi chú ngắn trên thẻ, khóa `v2.home.company.org.notes.<note>`. */
  note?: string;
  /**
   * Cách đơn vị dùng phân hệ này. `own` (mặc định): trang riêng của đơn vị. `branch`: trang
   * chung của công ty, mở kèm `?branch=<branchUnit>` để chỉ thấy dữ liệu của chi nhánh; dữ liệu
   * là một bảng nên nhập ở đâu bên kia cũng thấy. `planned`: chưa có bản theo đơn vị, thẻ khóa.
   */
  scope?: OrgUnitScope;
}

export type OrgUnitScope = "own" | "branch" | "planned";

/**
 * Đơn vị con: vận hành như một công ty con gắn với một chi nhánh, có quy trình riêng và
 * hạch toán riêng rồi cộng vào kế toán công ty. Tên ở `v2.home.company.org.units.<id>`.
 */
export interface OrgUnitDef {
  id: string;
  /** Khóa nhóm đơn vị; chi nhánh của nhóm chọn ở Thiết lập > Chi nhánh. */
  branchUnit: V2BranchUnitKey;
  tone: WorkflowCanvasTone;
  /** Nhóm menu riêng của đơn vị, nếu có. */
  sectionId?: string;
  /** Giá trị `?group=` của trang quy trình con. */
  processGroup: string;
  departments: OrgUnitDepartmentDef[];
}

/** Nhóm menu của kế toán công ty: nhận chứng từ của mọi phòng ban và đơn vị. */
export const ORG_ACCOUNTING_SECTION = "sec-accounting";
/** Cột Kế toán: một phòng ban như các phòng ban khác, mỗi hàng có thẻ sổ của hàng đó ở đầu ô. */
export const ORG_ACCOUNTING_COLUMN = "accounting";
/** Cột Ban giám đốc: nơi duyệt chứng từ và xem báo cáo để ra quyết định. */
export const ORG_MANAGEMENT_COLUMN = "management";
/** Trang hộp duyệt chung. */
export const ORG_APPROVALS_CARD = "approvals";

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
      { id: "procurement-orders-erp" },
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
  {
    id: ORG_ACCOUNTING_COLUMN,
    tone: "violet",
    sectionIds: [ORG_ACCOUNTING_SECTION],
    cards: [
      {
        id: "erp-invoices",
        v2Id: "invoices-finance",
      },
      { id: "cashflow-management" },
      { id: "invoice-debts" },
      { id: "journal-entries-finance" },
      {
        id: "financial-statements-finance",
      },
    ],
  },
  {
    id: ORG_MANAGEMENT_COLUMN,
    tone: "slate",
    sectionIds: [],
    cards: [
      { id: ORG_APPROVALS_CARD },
      { id: "financial-statements-finance", tabs: ["b02"] },
    ],
  },
];

/**
 * Bước trình Ban giám đốc duyệt trên sơ đồ: chỉ đề nghị mua hàng, dịch vụ và phiếu chi. Ban
 * giám đốc không duyệt hạch toán (bút toán do kế toán duyệt), nên không có Nhật ký chung ở đây.
 * `scope` là `company` hoặc id đơn vị con; `card` là trang chứa chứng từ cần duyệt.
 */
export const ORG_APPROVAL_SOURCES: readonly {
  scope: string;
  card: string;
  tab?: string;
}[] = [
  { scope: "garage", card: "garage-procurement" },
  { scope: "garage", card: "cashflow-garage" },
];

/**
 * Đơn vị con hiện có. Thêm chi nhánh mới thì thêm một mục ở đây và một file quy trình
 * trong `SECTION_PROCESSES`; `orgStructure.spec.ts` báo lỗi khi thiếu.
 */
export const ORG_UNITS: readonly OrgUnitDef[] = [
  {
    id: "garage",
    branchUnit: V2_BRANCH_UNIT.GARAGE,
    tone: "rose",
    sectionId: "sec-garage",
    processGroup: "garage",
    departments: [
      {
        id: "service",
        card: {
          id: "cases-garage",
        },
        column: "sales",
        parent: "erp-sales-orders",
      },
      {
        id: "purchasing",
        card: {
          id: "garage-procurement",
        },
        column: "purchasing",
        parent: "purchasing",
      },
      {
        id: "inventory",
        card: { id: "garage-stock-vouchers" },
        column: "inventory",
        parent: "erp-inventory-vouchers",
      },
      {
        id: "finance",
        card: {
          id: "cashflow-garage",
        },
        column: ORG_ACCOUNTING_COLUMN,
      },
      {
        id: "care",
        card: {
          id: "garage-customer-care",
        },
        column: "sales",
        parent: "after-sales",
      },
      {
        id: "production",
        card: { id: "erp-production" },
        column: "production",
        scope: "planned",
      },
      {
        id: "hr",
        card: { id: "employees-management" },
        column: "hr",
        parent: "employees-management",
        scope: "branch",
      },
      {
        id: ORG_MANAGEMENT_COLUMN,
        card: { id: ORG_APPROVALS_CARD },
        column: ORG_MANAGEMENT_COLUMN,
        parent: ORG_APPROVALS_CARD,
      },
    ],
  },
  {
    id: "vinfast",
    branchUnit: V2_BRANCH_UNIT.DAO_TRI,
    tone: "teal",
    sectionId: "sec-vinfast",
    processGroup: "vinfast",
    departments: [
      {
        id: "sales",
        card: { id: "erp-sales-orders" },
        column: "sales",
        scope: "planned",
      },
      {
        id: "purchasing",
        card: { id: "purchasing" },
        column: "purchasing",
        scope: "planned",
      },
      {
        id: "parts",
        card: { id: "vinfast-parts-stock" },
        column: "inventory",
        parent: "erp-inventory-stock",
      },
      {
        id: "finance",
        card: { id: "cashflow-management" },
        column: ORG_ACCOUNTING_COLUMN,
        parent: "cashflow-management",
        scope: "branch",
      },
      {
        id: "production",
        card: { id: "erp-production" },
        column: "production",
        scope: "planned",
      },
      {
        id: "hr",
        card: { id: "employees-management" },
        column: "hr",
        parent: "employees-management",
        scope: "branch",
      },
      {
        id: ORG_MANAGEMENT_COLUMN,
        card: { id: ORG_APPROVALS_CARD },
        column: ORG_MANAGEMENT_COLUMN,
        scope: "planned",
      },
    ],
  },
  {
    id: "lvl",
    branchUnit: V2_BRANCH_UNIT.LE_VAN_LUONG,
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
        id: "purchasing",
        card: { id: "purchasing" },
        column: "purchasing",
        scope: "planned",
      },
      {
        id: "inventory",
        card: { id: "erp-inventory-vouchers" },
        column: "inventory",
        scope: "planned",
      },
      {
        id: "production",
        card: { id: "erp-production" },
        column: "production",
        scope: "planned",
      },
      {
        id: "hr",
        card: { id: "employees-management" },
        column: "hr",
        parent: "employees-management",
        scope: "branch",
      },
      {
        id: ORG_MANAGEMENT_COLUMN,
        card: { id: ORG_APPROVALS_CARD },
        column: ORG_MANAGEMENT_COLUMN,
        scope: "planned",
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
