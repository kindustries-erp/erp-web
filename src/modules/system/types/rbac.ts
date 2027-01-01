export interface Role {
  id: string;
  name: string;
  description?: string | null;
  icon?: string | null;
  admin_access?: boolean;
  app_access?: boolean;
  is_active?: boolean;
  isActive?: boolean;
  createdAt?: string;
  /** May be a count, an array of user IDs, or user objects from RBAC APIs. */
  users?: number | Array<string | RoleUserSummary>;
}

export interface RoleUserSummary {
  id?: string;
  email?: string | null;
  first_name?: string | null;
  last_name?: string | null;
}

export interface CreateRoleDto {
  name: string;
  description?: string;
}

export interface UpdateRoleDto {
  name?: string;
  description?: string;
}

export enum ErpResource {
  SUPER_ADMIN = "*",
  ADMIN_USERS = "admin_users",
  EMPLOYEES = "employees",
  BUSINESS_PARTNERS = "business_partners",
  PURCHASE_ORDERS = "purchase_orders",
  SALES_ORDERS = "sales_orders",
  INVENTORY_ITEMS = "inventory_items",
  INVENTORY_VOUCHERS = "inventory_vouchers",
  GOODS_RECEIPTS = "goods_receipts",
  GOODS_ISSUES = "goods_issues",
  INVENTORY_ADJUSTMENTS = "inventory_adjustments",
  BOM = "bom",
  PRODUCTION = "production",
  ACTIVITY_LOGS = "activity_logs",
  EMAIL_INGEST = "email_ingest",
  JOURNAL_ENTRIES = "journal_entries",
  PROCUREMENT_ORDERS = "procurement_orders",
  FIXED_ASSETS = "fixed_assets",
  ATTENDANCE = "attendance",
  PAYROLL = "payroll",
  SOCIAL_INSURANCE = "social_insurance",
  GARAGE = "garage",
  /** Trang tiến độ xưởng: xem (`read`), ghi công đoạn/nhật ký (`update`). */
  GARAGE_WORKSHOP = "garage_workshop",
  GARAGE_DEBTS = "garage_debts",
  GARAGE_CASHFLOW = "garage_cashflow",
  GARAGE_GOODS_RECEIPTS = "garage_goods_receipts",
  GARAGE_STOCK_VOUCHERS = "garage_stock_vouchers",
  GARAGE_STOCK_LEDGER = "garage_stock_ledger",
  /** Danh mục mã hàng/dịch vụ garage (đơn giá dùng để điền sẵn dòng báo giá). */
  GARAGE_ITEMS = "garage_items",
  GARAGE_PROCUREMENT_ORDERS = "garage_procurement_orders",
  GARAGE_PROCUREMENT_REQUESTS = "garage_procurement_requests",
  GARAGE_VEHICLE_RECEPTIONS = "garage_vehicle_receptions",
  GARAGE_VEHICLE_CHECK_TEMPLATES = "garage_vehicle_check_templates",
  ACCOUNTING_CONFIGS = "accounting_configs",
  INVOICES = "invoices",
  INVOICE_DEBTS = "invoice_debts",
  SALES_REPORTS = "sales_reports",
  PURCHASING_REPORTS = "purchasing_reports",
  SYS_TAGS = "sys_tags",
  BANK_STATEMENTS = "bank_statements",
  CASH_STATEMENTS = "cash_statements",
  PURCHASE_REQUESTS = "purchase_requests",
  VEHICLES = "vehicles",
  VINFAST = "vinfast",
  PAYMENT_VOUCHERS = "payment_vouchers",
  LOANS = "loans",
  CASHFLOW_VOUCHERS = "erp_cashflow_vouchers",
  DASHBOARD = "dashboard",
  ATTACHMENTS = "attachments",
}

export enum ErpAction {
  ALL = "*",
  READ = "read",
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  MANAGE = "manage",
}

export type CrudAction = "create" | "read" | "update" | "delete";

export interface PermissionFieldDef {
  field: string;
  name?: string;
  type?: string;
  hidden?: boolean;
  readonly?: boolean;
}

export interface PermissionEditorPayload {
  permission: Permission;
  availableFields: PermissionFieldDef[];
  isAllFields: boolean;
}

export interface Permission {
  id?: string;
  policy?: string;
  collection: string;
  action: CrudAction;
  access: boolean;
  fields?: string[] | "*";
  permissions?: Record<string, unknown> | null;
  validation?: Record<string, unknown> | null;
  presets?: Record<string, unknown> | null;
}

export interface PermissionConfig {
  isAllFields: boolean;
  fields: string[];
  permissions: Record<string, unknown> | null;
  validation: Record<string, unknown> | null;
  presets: Record<string, unknown> | null;
}

export type PermissionConfigMap = Record<
  string,
  Record<CrudAction, PermissionConfig>
>;

export interface SavePermissionsDto {
  permissions: Permission[];
}

export interface CollectionDef {
  collection: string;
  label: string;
  group: string;
}

export const RBAC_COLLECTIONS: CollectionDef[] = [
  // Tài chính
  {
    collection: "payment_vouchers",
    label: "Phiếu thu/chi",
    group: "Tài chính",
  },
  {
    collection: "payment_voucher_attachments",
    label: "Đính kèm chứng từ",
    group: "Tài chính",
  },
  {
    collection: "payment_voucher_approval_logs",
    label: "Nhật ký duyệt phiếu thu/chi",
    group: "Tài chính",
  },
  {
    collection: "bank_statements",
    label: "Ngân hàng (Tài khoản & Sao kê)",
    group: "Tài chính",
  },
  {
    collection: "cash_statements",
    label: "Tiền mặt (Sổ quỹ & Thu chi)",
    group: "Tài chính",
  },
  { collection: "erp_branches", label: "Chi nhánh", group: "Tài chính" },
  {
    collection: "erp_chart_of_accounts",
    label: "Sơ đồ tài khoản",
    group: "Tài chính",
  },
  {
    collection: "accounting_accounts",
    label: "Tài khoản kế toán",
    group: "Tài chính",
  },
  {
    collection: "opening_balances",
    label: "Số dư đầu kỳ",
    group: "Tài chính",
  },
  {
    collection: "voucher_numbering_configs",
    label: "Cấu hình số chứng từ",
    group: "Tài chính",
  },
  {
    collection: "partner_ledger_items",
    label: "Công nợ phải thu/phải trả",
    group: "Tài chính",
  },
  {
    collection: "partner_ledger_settlements",
    label: "Bù trừ công nợ",
    group: "Tài chính",
  },
  // Nhân sự
  { collection: "erp_employees", label: "Nhân viên", group: "Nhân sự" },
  { collection: "erp_departments", label: "Phòng ban", group: "Nhân sự" },
  { collection: "erp_positions", label: "Chức danh", group: "Nhân sự" },
  // Đối tác
  { collection: "erp_business_partners", label: "Đối tác", group: "Đối tác" },
  {
    collection: "erp_business_partner_roles",
    label: "Vai trò đối tác",
    group: "Đối tác",
  },
  {
    collection: "erp_business_partner_contacts",
    label: "Liên hệ đối tác",
    group: "Đối tác",
  },
  {
    collection: "erp_business_partner_bank_accounts",
    label: "TK NH đối tác",
    group: "Đối tác",
  },
  // Hệ thống
  {
    collection: "sys_tags",
    label: "Tags",
    group: "Hệ thống",
  },
  {
    collection: "attachments",
    label: "Quản lý tài liệu",
    group: "Hệ thống",
  },
  {
    collection: "dashboard",
    label: "Tổng quan",
    group: "Hệ thống",
  },
  // Kế toán / Tài chính
  {
    collection: "invoices",
    label: "Hóa đơn",
    group: "Tài chính",
  },
  {
    collection: "invoice_debts",
    label: "Công nợ (Khách hàng & Nhà cung cấp)",
    group: "Tài chính",
  },
  // Garage & Xưởng dịch vụ
  {
    collection: "garage",
    label: "Quản lý Garage",
    group: "Garage & Xưởng dịch vụ",
  },
  {
    collection: "garage_workshop",
    label: "Tiến độ xưởng Garage",
    group: "Garage & Xưởng dịch vụ",
  },
  {
    collection: "garage_debts",
    label: "Công nợ Garage",
    group: "Garage & Xưởng dịch vụ",
  },
  {
    collection: "garage_cashflow",
    label: "Dòng tiền Garage",
    group: "Garage & Xưởng dịch vụ",
  },
  {
    collection: "garage_goods_receipts",
    label: "Phiếu nhập kho Garage",
    group: "Garage & Xưởng dịch vụ",
  },
  {
    collection: "garage_stock_vouchers",
    label: "Chứng từ kho Garage",
    group: "Garage & Xưởng dịch vụ",
  },
  {
    collection: "garage_stock_ledger",
    label: "Tồn kho Garage",
    group: "Garage & Xưởng dịch vụ",
  },
  {
    collection: "garage_procurement_requests",
    label: "Đề nghị mua hàng Garage",
    group: "Garage & Xưởng dịch vụ",
  },
  {
    collection: "garage_procurement_orders",
    label: "Đơn mua hàng Garage",
    group: "Garage & Xưởng dịch vụ",
  },
  {
    collection: "garage_vehicle_receptions",
    label: "Phiếu tiếp nhận và bàn giao xe",
    group: "Garage & Xưởng dịch vụ",
  },
  {
    collection: "garage_vehicle_check_templates",
    label: "Cấu hình phiếu tiếp nhận xe",
    group: "Garage & Xưởng dịch vụ",
  },
];

export const CRUD_ACTIONS: { action: CrudAction; label: string }[] = [
  { action: "create", label: "Tạo" },
  { action: "read", label: "Xem" },
  { action: "update", label: "Sửa" },
  { action: "delete", label: "Xóa" },
];

export type PermissionMap = Record<string, Record<CrudAction, boolean>>;

export interface PermissionResourceGroup {
  groupKey: string;
  labelKey: string;
  defaultLabel: string;
  resources: string[];
}

export const PERMISSION_RESOURCE_GROUPS: PermissionResourceGroup[] = [
  {
    groupKey: "overview",
    labelKey: "rbac.groups.overview",
    defaultLabel: "Tổng quan",
    resources: [ErpResource.DASHBOARD],
  },
  {
    groupKey: "sales",
    labelKey: "rbac.groups.sales",
    defaultLabel: "Bán hàng",
    resources: [ErpResource.SALES_ORDERS, ErpResource.SALES_REPORTS],
  },
  {
    groupKey: "purchasing",
    labelKey: "rbac.groups.purchasing",
    defaultLabel: "Mua hàng",
    resources: [
      ErpResource.PURCHASE_ORDERS,
      ErpResource.PURCHASE_REQUESTS,
      ErpResource.PURCHASING_REPORTS,
    ],
  },
  {
    groupKey: "inventory",
    labelKey: "rbac.groups.inventory",
    defaultLabel: "Kho & Tồn kho",
    resources: [
      ErpResource.INVENTORY_ITEMS,
      ErpResource.INVENTORY_VOUCHERS,
      ErpResource.GOODS_RECEIPTS,
      ErpResource.GOODS_ISSUES,
      ErpResource.INVENTORY_ADJUSTMENTS,
    ],
  },
  {
    groupKey: "manufacturing",
    labelKey: "rbac.groups.manufacturing",
    defaultLabel: "Sản xuất & BOM",
    resources: [ErpResource.BOM, ErpResource.PRODUCTION],
  },
  {
    groupKey: "garage",
    labelKey: "rbac.groups.garage",
    defaultLabel: "Garage & Xưởng dịch vụ",
    resources: [
      ErpResource.GARAGE,
      ErpResource.GARAGE_WORKSHOP,
      ErpResource.GARAGE_DEBTS,
      ErpResource.GARAGE_CASHFLOW,
      ErpResource.GARAGE_GOODS_RECEIPTS,
      ErpResource.GARAGE_PROCUREMENT_REQUESTS,
      ErpResource.GARAGE_PROCUREMENT_ORDERS,
      ErpResource.GARAGE_VEHICLE_RECEPTIONS,
      ErpResource.GARAGE_VEHICLE_CHECK_TEMPLATES,
    ],
  },
  {
    groupKey: "vinfast",
    labelKey: "rbac.groups.vinfast",
    defaultLabel: "VinFast & Xe cộ",
    resources: [ErpResource.VINFAST, ErpResource.VEHICLES],
  },
  {
    groupKey: "accounting",
    labelKey: "rbac.groups.accounting",
    defaultLabel: "Kế toán & Dòng tiền",
    resources: [
      ErpResource.INVOICES,
      ErpResource.INVOICE_DEBTS,
      ErpResource.BANK_STATEMENTS,
      ErpResource.CASH_STATEMENTS,
      ErpResource.JOURNAL_ENTRIES,
      ErpResource.ACCOUNTING_CONFIGS,
      ErpResource.PAYMENT_VOUCHERS,
      ErpResource.CASHFLOW_VOUCHERS,
    ],
  },
  {
    groupKey: "system",
    labelKey: "rbac.groups.system",
    defaultLabel: "Quản trị & Hệ thống",
    resources: [
      ErpResource.ADMIN_USERS,
      ErpResource.EMPLOYEES,
      ErpResource.BUSINESS_PARTNERS,
      ErpResource.ACTIVITY_LOGS,
      ErpResource.EMAIL_INGEST,
      ErpResource.SYS_TAGS,
      ErpResource.ATTACHMENTS,
    ],
  },
];
