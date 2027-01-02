export enum V2ErpResource {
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
  GARAGE = "garage",
  GARAGE_WORKSHOP = "garage_workshop",
  GARAGE_DEBTS = "garage_debts",
  GARAGE_CASHFLOW = "garage_cashflow",
  GARAGE_GOODS_RECEIPTS = "garage_goods_receipts",
  GARAGE_STOCK_VOUCHERS = "garage_stock_vouchers",
  /** Phiếu nhập khác (không qua đơn mua) */
  GARAGE_STOCK_RECEIPTS = "garage_stock_receipts",
  GARAGE_STOCK_ISSUES = "garage_stock_issues",
  /** Phiếu điều chỉnh kho */
  GARAGE_STOCK_ADJUSTMENTS = "garage_stock_adjustments",
  /** Phiếu điều chuyển giữa các kho */
  GARAGE_STOCK_TRANSFERS = "garage_stock_transfers",
  /** Danh mục kho */
  GARAGE_WAREHOUSES = "garage_warehouses",
  GARAGE_STOCK_LEDGER = "garage_stock_ledger",
  GARAGE_INVOICE_STOCK = "garage_invoice_stock",
  GARAGE_ITEMS = "garage_items",
  /** Đề nghị mua chung */
  PROCUREMENT_REQUESTS = "procurement_requests",
  /** Đơn mua chung toàn công ty (tài sản, công cụ dụng cụ, dịch vụ) */
  PROCUREMENT_ORDERS = "procurement_orders",
  /** Sổ tài sản cố định và công cụ dụng cụ */
  FIXED_ASSETS = "fixed_assets",
  /** Bảng công theo chi nhánh và tháng */
  ATTENDANCE = "attendance",
  /** Lương theo chi nhánh và tháng */
  PAYROLL = "payroll",
  /** Bảng đóng BHXH và đối soát C12 */
  SOCIAL_INSURANCE = "social_insurance",
  GARAGE_PROCUREMENT_ORDERS = "garage_procurement_orders",
  GARAGE_PROCUREMENT_REQUESTS = "garage_procurement_requests",
  /** Phiếu tiếp nhận và bàn giao xe */
  GARAGE_VEHICLE_RECEPTIONS = "garage_vehicle_receptions",
  /** Cấu hình khối/hạng mục/góc chụp của phiếu tiếp nhận */
  GARAGE_VEHICLE_CHECK_TEMPLATES = "garage_vehicle_check_templates",
  /** Hồ sơ khách garage (SĐT, xe, lịch sử phiếu, công nợ) */
  GARAGE_CUSTOMERS = "garage_customers",
  GARAGE_CUSTOMER_CARE = "garage_customer_care",
  AI_HUB_GARAGE = "ai_hub_garage",
  AI_HUB_GATEWAY = "ai_hub_gateway",
  COMPANY_PROFILE = "company_profile",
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
  CALENDAR_EVENTS = "calendar_events",
}

export enum V2ErpAction {
  ALL = "*",
  READ = "read",
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  APPROVE = "approve",
  REJECT = "reject",
  MANAGE = "manage",
  PURGE = "purge",
}
