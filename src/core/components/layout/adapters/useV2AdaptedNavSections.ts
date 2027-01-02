import { useMemo } from "react";
import { useT } from "@/core/i18n";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { isAdminEmail as checkAdminEmail } from "@/v2/shared/utils/v2AdminEmail";
import { useHasPermission } from "@/shared/hooks/useHasPermission";
import { ErpResource, ErpAction } from "@/modules/system/types/rbac";
import {
  type V2SidebarSectionData,
  type V2SidebarItem,
  Landmark,
  Banknote,
} from "@/v2/shared/components";
import {
  CalendarCheck,
  Boxes,
  Users,
  FileText,
  Building2,
  Layers,
  Network,
  Factory,
  Shield,
  Package,
  Warehouse,
  LayoutDashboard,
  Wallet,
  Settings,
  UserSquare2,
  Car,
  Paperclip,
  Mail,
  PackageCheck,
  Receipt,
  ReceiptText,
  ShieldCheck,
  ClipboardList,
  FileSpreadsheet,
  Sliders,
  Calculator,
  Contact,
  MessageSquareText,
} from "lucide-react";

export function useV2AdaptedNavSections(): V2SidebarSectionData[] {
  const t = useT();
  const { employee, impersonation } = useAuthStore();
  const isAdminEmail = checkAdminEmail(employee?.email);
  const isImpersonating = Boolean(impersonation?.active);

  // RBAC checks
  const canReadDashboard = useHasPermission(
    ErpResource.DASHBOARD,
    ErpAction.READ,
  );
  const canReadAttachments = useHasPermission(
    ErpResource.ATTACHMENTS,
    ErpAction.READ,
  );

  const canReadSalesOrders = useHasPermission(
    ErpResource.SALES_ORDERS,
    ErpAction.READ,
  );
  const canReadCustomers = useHasPermission(
    ErpResource.BUSINESS_PARTNERS,
    ErpAction.READ,
  );
  const canReadSalesReports = useHasPermission(
    ErpResource.SALES_REPORTS,
    ErpAction.READ,
  );
  const showSales =
    canReadSalesOrders || canReadCustomers || canReadSalesReports;

  const canReadPurchasing = useHasPermission(
    ErpResource.PURCHASE_ORDERS,
    ErpAction.READ,
  );
  const canReadSuppliers = useHasPermission(
    ErpResource.BUSINESS_PARTNERS,
    ErpAction.READ,
  );
  const canReadPurchasingReports = useHasPermission(
    ErpResource.PURCHASING_REPORTS,
    ErpAction.READ,
  );
  const showPurchasing =
    canReadPurchasing || canReadSuppliers || canReadPurchasingReports;

  const canReadInventoryItems = useHasPermission(
    ErpResource.INVENTORY_ITEMS,
    ErpAction.READ,
  );
  const canReadInventoryVouchers = useHasPermission(
    ErpResource.INVENTORY_VOUCHERS,
    ErpAction.READ,
  );
  const showInventory = canReadInventoryItems || canReadInventoryVouchers;

  const canReadBom = useHasPermission(ErpResource.BOM, ErpAction.READ);
  const canReadProduction = useHasPermission(
    ErpResource.PRODUCTION,
    ErpAction.READ,
  );
  const showManufacturing = canReadBom || canReadProduction;

  // Garage
  const canReadGarageCashflow = useHasPermission(
    ErpResource.GARAGE_CASHFLOW,
    ErpAction.READ,
  );
  const canReadGarageCases = useHasPermission(
    ErpResource.GARAGE,
    ErpAction.READ,
  );
  const canReadGarageWorkshop = useHasPermission(
    ErpResource.GARAGE_WORKSHOP,
    ErpAction.READ,
  );
  const canReadGarageDebts = useHasPermission(
    ErpResource.GARAGE_DEBTS,
    ErpAction.READ,
  );
  // Hồ sơ khách garage: resource `garage_customers` chưa có trong enum V1 nên dùng chuỗi
  const canReadGarageCustomers = useHasPermission(
    "garage_customers",
    ErpAction.READ,
  );
  // Chăm sóc khách qua Zalo: resource `garage_customer_care` chưa có trong enum V1
  const canReadGarageCustomerCare = useHasPermission(
    "garage_customer_care",
    ErpAction.READ,
  );
  const canReadGarageOpex = canReadGarageCases;
  const canReadGarageStockVouchers = useHasPermission(
    ErpResource.GARAGE_STOCK_VOUCHERS,
    ErpAction.READ,
  );
  const canReadGarageStockLedger = useHasPermission(
    ErpResource.GARAGE_STOCK_LEDGER,
    ErpAction.READ,
  );
  const canReadGarageItems = useHasPermission(
    ErpResource.GARAGE_ITEMS,
    ErpAction.READ,
  );
  const canReadGaragePurchaseOrders = useHasPermission(
    ErpResource.GARAGE_PROCUREMENT_ORDERS,
    ErpAction.READ,
  );
  const canReadGarageProcurementRequests = useHasPermission(
    ErpResource.GARAGE_PROCUREMENT_REQUESTS,
    ErpAction.READ,
  );
  const showGarage =
    canReadGarageCases ||
    canReadGarageWorkshop ||
    canReadGarageProcurementRequests ||
    canReadGaragePurchaseOrders ||
    canReadGarageStockVouchers ||
    canReadGarageStockLedger ||
    canReadGarageItems ||
    canReadGarageCashflow ||
    canReadGarageDebts ||
    canReadGarageCustomers ||
    canReadGarageOpex;

  // Vinfast
  const canReadVinfast = useHasPermission(ErpResource.VINFAST, ErpAction.READ);

  // Accounting
  const canReadInvoices = useHasPermission(
    ErpResource.INVOICES,
    ErpAction.READ,
  );
  const canReadDebts =
    useHasPermission(ErpResource.INVOICE_DEBTS, ErpAction.READ) ||
    canReadInvoices;
  const canReadBankStatements = useHasPermission(
    ErpResource.BANK_STATEMENTS,
    ErpAction.READ,
  );
  const canReadCashStatements = useHasPermission(
    ErpResource.CASH_STATEMENTS,
    ErpAction.READ,
  );
  const canReadProcurementOrders = useHasPermission(
    ErpResource.PROCUREMENT_ORDERS,
    ErpAction.READ,
  );
  const canReadAttendance = useHasPermission(
    ErpResource.ATTENDANCE,
    ErpAction.READ,
  );
  const canReadInsurance = useHasPermission(
    ErpResource.SOCIAL_INSURANCE,
    ErpAction.READ,
  );
  const canReadPayroll = useHasPermission(ErpResource.PAYROLL, ErpAction.READ);
  const canReadFixedAssets = useHasPermission(
    ErpResource.FIXED_ASSETS,
    ErpAction.READ,
  );
  const canReadJournalEntries = useHasPermission(
    ErpResource.JOURNAL_ENTRIES,
    ErpAction.READ,
  );
  const canReadAccountingConfigs = useHasPermission(
    ErpResource.ACCOUNTING_CONFIGS,
    ErpAction.READ,
  );
  const showCashflow = canReadBankStatements || canReadCashStatements;
  const showOpex = canReadBankStatements && isAdminEmail;
  const showAccounting =
    canReadInvoices ||
    canReadDebts ||
    showCashflow ||
    showOpex ||
    canReadJournalEntries ||
    canReadFixedAssets ||
    canReadAccountingConfigs;

  // Personal (Cá nhân)
  const showPersonal = !isImpersonating;

  // HR & Admin
  const canReadEmployees = useHasPermission(
    ErpResource.EMPLOYEES,
    ErpAction.READ,
  );
  const showHR = canReadEmployees;
  const showAdmin =
    showHR ||
    canReadAttendance ||
    canReadPayroll ||
    canReadInsurance ||
    canReadAttachments;

  // Settings
  const canReadAdminUsers = useHasPermission(
    ErpResource.ADMIN_USERS,
    ErpAction.READ,
  );
  const canManageAdminUsers = useHasPermission(
    ErpResource.ADMIN_USERS,
    ErpAction.MANAGE,
  );
  const canReadActivityLogs = useHasPermission(
    ErpResource.ACTIVITY_LOGS,
    ErpAction.READ,
  );
  const canReadSysTags = useHasPermission(ErpResource.SYS_TAGS, ErpAction.READ);
  const canReadEmailInbox = useHasPermission(
    ErpResource.EMAIL_INGEST,
    ErpAction.READ,
  );
  const canReadCustomFields =
    canReadAdminUsers ||
    canReadInvoices ||
    canReadBankStatements ||
    canReadBom ||
    canReadInventoryItems ||
    canReadInventoryVouchers;

  const canReadCheckTemplates =
    useHasPermission(
      ErpResource.GARAGE_VEHICLE_CHECK_TEMPLATES,
      ErpAction.READ,
    ) && isAdminEmail;

  const showSettingsAccess = canReadAdminUsers || canReadActivityLogs;
  const showSettingsGeneral =
    canReadAdminUsers ||
    canReadSysTags ||
    canReadBankStatements ||
    canReadCashStatements ||
    canReadCheckTemplates;
  const showSettings =
    showSettingsAccess ||
    showSettingsGeneral ||
    canReadEmailInbox ||
    canReadInvoices ||
    canReadBankStatements ||
    canReadBom ||
    canReadInventoryItems ||
    canReadInventoryVouchers;

  return useMemo(() => {
    const sections: V2SidebarSectionData[] = [];

    // 1. Dashboard (Tạm thời tắt page Tổng quan /dashboard, giữ Tổng quan Quản trị v2)
    if (canReadDashboard && isAdminEmail) {
      sections.push({
        id: "sec-dashboard",
        label: undefined,
        items: [
          {
            id: "admin-dashboard-v2",
            label: t("nav.items.adminDashboardV2", "Tổng quan Quản trị"),
            icon: LayoutDashboard,
            href: "/admin-dashboard-v2",
          },
        ],
      });
    }

    // 2. Bán hàng
    if (showSales) {
      const items: V2SidebarItem[] = [];
      if (canReadSalesReports) {
        items.push({
          id: "sales-report-dashboard",
          label: t("nav.items.salesReportDashboard", "Báo cáo bán hàng"),
          icon: LayoutDashboard,
          href: "/sales-report-dashboard",
        });
      }
      if (canReadSalesOrders) {
        items.push({
          id: "erp-sales-orders",
          label: t("nav.items.erpSalesOrders", "Đơn bán hàng"),
          icon: Boxes,
          href: "/erp-sales-orders",
        });
      }
      if (canReadCustomers) {
        items.push({
          id: "erp-customers",
          label: isAdminEmail
            ? t("nav.items.customersOld", "Khách hàng (cũ)")
            : t("nav.items.customers", "Khách hàng"),
          icon: Users,
          href: "/erp-customers",
        });
        if (isAdminEmail) {
          items.push({
            id: "customers-v2",
            label: t("nav.items.customersV2", "Khách hàng"),
            icon: Users,
            href: "/customers-v2",
          });
        }
      }
      if (canReadSalesOrders) {
        items.push({
          id: "after-sales",
          label: t("nav.items.afterSales", "Sau bán hàng"),
          icon: Shield,
          href: "/after-sales",
        });
      }
      if (items.length > 0) {
        sections.push({
          id: "sec-sales",
          label: t("nav.sections.sales", "BÁN HÀNG"),
          items,
        });
      }
    }

    // 3. Mua hàng
    if (showPurchasing) {
      const items: V2SidebarItem[] = [];
      if (canReadPurchasingReports) {
        items.push({
          id: "purchasing-report-dashboard",
          label: t("nav.items.purchasingReportDashboard", "Báo cáo mua hàng"),
          icon: LayoutDashboard,
          href: "/purchasing-report-dashboard",
        });
      }
      if (canReadPurchasing) {
        items.push({
          id: "purchasing",
          label: t("nav.items.purchasing", "Mua hàng"),
          icon: FileText,
          href: "/purchasing",
        });
      }
      if (canReadProcurementOrders) {
        items.push({
          id: "procurement-orders-erp",
          label: t("nav.items.procurementOrdersErp", "Đơn mua chung"),
          icon: FileText,
          href: "/procurement-orders-erp",
        });
      }
      if (canReadSuppliers) {
        items.push({
          id: "erp-suppliers",
          label: isAdminEmail
            ? t("nav.items.suppliersOld", "Nhà cung cấp (cũ)")
            : t("nav.items.suppliers", "Nhà cung cấp"),
          icon: Building2,
          href: "/erp-suppliers",
        });
        if (isAdminEmail) {
          items.push({
            id: "suppliers-v2",
            label: t("nav.items.suppliersV2", "Nhà cung cấp"),
            icon: Building2,
            href: "/suppliers-v2",
          });
        }
      }
      if (items.length > 0) {
        sections.push({
          id: "sec-purchasing",
          label: t("nav.sections.purchasing", "MUA HÀNG"),
          items,
        });
      }
    }

    // 4. Kho
    if (showInventory) {
      const items: V2SidebarItem[] = [];
      if (canReadInventoryItems) {
        items.push({
          id: "inventory-dashboard",
          label: t("nav.items.inventoryDashboard", "Tổng quan kho"),
          icon: LayoutDashboard,
          href: "/inventory-dashboard",
        });
      }
      if (canReadInventoryVouchers) {
        items.push({
          id: "erp-inventory-vouchers",
          label: t("nav.items.erpInventoryVouchers", "Chứng từ kho"),
          icon: FileText,
          href: "/erp-inventory-vouchers",
        });
      }
      if (canReadInventoryItems) {
        items.push({
          id: "erp-inventory-stock",
          label: t("nav.items.erpInventoryStock", "Tồn kho"),
          icon: Package,
          href: "/erp-inventory-stock",
        });
        items.push({
          id: "erp-inventory-tracking",
          label: t("nav.items.erpInventoryTrackingGroup", "Theo dõi hàng hoá"),
          icon: Layers,
          href: "/erp-inventory-tracking",
        });
      }
      if (items.length > 0) {
        sections.push({
          id: "sec-inventory",
          label: t("nav.sections.inventory", "KHO"),
          items,
        });
      }
    }

    // 5. Sản xuất / Xưởng
    if (showManufacturing) {
      const items: V2SidebarItem[] = [];
      if (canReadBom) {
        items.push({
          id: "erp-bom",
          label: t("nav.items.erpBom", "Định mức BOM"),
          icon: Network,
          href: "/erp-bom",
        });
      }
      if (canReadProduction) {
        items.push({
          id: "erp-production",
          label: t("nav.items.erpProduction", "Lệnh sản xuất"),
          icon: Factory,
          href: "/erp-production",
        });
      }
      if (canReadProduction || canReadInventoryItems) {
        items.push({
          id: "erp-finished-goods",
          label: t("nav.items.erpFinishedGoods", "Thành phẩm"),
          icon: PackageCheck,
          href: "/erp-finished-goods",
        });
      }
      if (items.length > 0) {
        sections.push({
          id: "sec-manufacturing",
          label: t("nav.sections.manufacturing", "SẢN XUẤT / XƯỞNG"),
          items,
        });
      }
    }

    // 6. Garage
    if (showGarage) {
      const items: V2SidebarItem[] = [];
      if (canReadGarageCases) {
        items.push({
          id: "garage-cases-legacy",
          label: t("nav.items.garageCasesLegacy", "Hoạt động garage (legacy)"),
          icon: Car,
          href: "/garage-cases-legacy",
        });
      }
      if (canReadGarageCases) {
        items.push({
          id: "cases-garage",
          label: t("nav.items.garageCases", "Hoạt động garage"),
          icon: Car,
          href: "/cases-garage",
        });
      }
      if (canReadGarageCashflow) {
        items.push({
          id: "garage-cashflow-legacy",
          label: t("nav.items.garageCashflowLegacy", "Thu chi garage (legacy)"),
          icon: Wallet,
          href: "/garage-cashflow-legacy",
        });
      }
      if (canReadGarageCashflow) {
        items.push({
          id: "cashflow-garage",
          label: t("nav.items.garageCashflow", "Thu chi & công nợ"),
          icon: Wallet,
          href: "/cashflow-garage",
        });
      }
      if (canReadGarageDebts) {
        items.push({
          id: "garage-debts-legacy",
          label: t("nav.items.garageDebtsLegacy", "Công nợ garage (legacy)"),
          icon: Users,
          href: "/garage-debts-legacy",
        });
      }
      if (canReadGarageCustomers) {
        items.push({
          id: "garage-customer-profiles",
          label: t("nav.items.garageCustomerProfiles", "Khách hàng garage"),
          icon: Contact,
          href: "/garage-customer-profiles",
        });
      }
      if (canReadGarageCustomerCare && isAdminEmail) {
        items.push({
          id: "garage-customer-care",
          label: t("nav.items.garageCustomerCare", "Chăm sóc khách Zalo"),
          icon: MessageSquareText,
          href: "/garage-customer-care",
        });
      }
      if (canReadGarageOpex) {
        items.push({
          id: "garage-opex-legacy",
          label: t(
            "nav.items.garageOpexLegacy",
            "Chi phí vận hành Garage (legacy)",
          ),
          icon: Receipt,
          href: "/garage-opex-legacy",
        });
      }
      // Chi phí vận hành đã là tab của Thu chi & công nợ; chỉ giữ mục riêng cho người không mở được trang đó.
      if (canReadGarageOpex && !canReadGarageCashflow) {
        items.push({
          id: "garage-opex",
          label: t("nav.items.garageOpex", "Chi phí vận hành Garage"),
          icon: Receipt,
          href: "/garage-opex",
        });
      }
      if (canReadGarageProcurementRequests || canReadGaragePurchaseOrders) {
        items.push({
          id: "garage-procurement",
          label: t("nav.items.garageProcurement", "Mua hàng Garage"),
          icon: ClipboardList,
          href: "/garage-procurement?tab=requests",
        });
      }
      if (canReadGarageStockVouchers) {
        items.push({
          id: "garage-stock-vouchers",
          label: t("nav.items.garageStockVouchers", "Chứng từ kho Garage"),
          icon: Package,
          href: "/garage-stock-vouchers",
        });
      }
      if (canReadGarageStockLedger) {
        items.push({
          id: "garage-stock-balances",
          label: t("nav.items.garageStockBalances", "Tồn kho Garage"),
          icon: Warehouse,
          href: "/garage-stock-balances",
        });
      }
      if (canReadGarageItems) {
        items.push({
          id: "garage-items",
          label: t("nav.items.garageItems", "Danh mục hàng Garage"),
          icon: Boxes,
          href: "/garage-items",
        });
      }
      if (items.length > 0) {
        sections.push({
          id: "sec-garage",
          label: t("nav.sections.garage", "GARAGE"),
          items,
        });
      }
    }

    // 7. Vinfast
    if (canReadVinfast) {
      sections.push({
        id: "sec-vinfast",
        label: t("nav.sections.vinfast", "VINFAST"),
        items: [
          {
            id: "vinfast-parts-stock",
            label: t("nav.items.vinfastPartsGroup", "Phụ tùng Vinfast"),
            icon: Package,
            href: "/vinfast-parts-stock",
          },
        ],
      });
    }

    // 8. Kế toán
    if (showAccounting) {
      const items: V2SidebarItem[] = [];
      if (showCashflow && isAdminEmail) {
        items.push({
          id: "cashflow-legacy",
          label: t("nav.items.cashflow", "Dòng tiền (legacy)"),
          icon: Wallet,
          href: "/cashflow-legacy",
        });
      }
      if (showCashflow) {
        items.push({
          id: "cashflow-management",
          label: t("nav.items.cashflowManagement", "Sao kê & sổ quỹ"),
          icon: Wallet,
          href: "/cashflow-management",
        });
      }
      if (canReadInvoices) {
        items.push({
          id: "erp-invoices",
          label: isAdminEmail
            ? t("nav.items.erpInvoicesLegacy", "Hóa đơn (legacy)")
            : t("nav.items.invoices", "Hóa đơn"),
          icon: ReceiptText,
          href: "/erp-invoices",
        });
        if (isAdminEmail) {
          items.push({
            id: "invoices-finance",
            isV2: true,
            label: t("nav.items.invoicesV2", "Hóa đơn"),
            icon: ReceiptText,
            href: "/invoices-finance",
          });
        }
      }
      if (canReadDebts) {
        items.push({
          id: "invoice-debts",
          label: t("nav.items.debts", "Công nợ theo đối tượng"),
          icon: Users,
          href: "/invoice-debts",
        });
      }
      if (showOpex) {
        items.push({
          id: "opex",
          label: t("nav.items.opex", "Chi phí vận hành"),
          icon: Receipt,
          href: "/opex",
        });
      }
      if (canReadJournalEntries) {
        items.push({
          id: "journal-entries-finance",
          label: t("nav.items.journalV2", "Nhật ký chung"),
          icon: FileText,
          href: "/journal-entries-finance",
        });
        items.push({
          id: "financial-statements-finance",
          label: t("nav.items.financialStatementsV2", "Báo cáo tài chính"),
          icon: FileText,
          href: "/financial-statements-finance",
        });
      }
      if (canReadFixedAssets) {
        items.push({
          id: "fixed-assets-finance",
          label: t("nav.items.fixedAssets", "Tài sản & công cụ dụng cụ"),
          icon: Layers,
          href: "/fixed-assets-finance",
        });
      }
      if (canReadAccountingConfigs) {
        items.push({
          id: "posting-rules-finance",
          label: t("nav.items.postingRules", "Quy tắc hạch toán"),
          icon: Layers,
          href: "/posting-rules-finance",
        });
        items.push({
          id: "settings-accounts",
          label: t("nav.items.accounts", "Hệ thống tài khoản"),
          icon: Layers,
          href: "/settings-accounts",
        });
      }

      if (items.length > 0) {
        sections.push({
          id: "sec-accounting",
          label: t("nav.sections.accounting", "KẾ TOÁN"),
          items,
        });
      }
    }

    // 9. Admin / HR
    if (showAdmin) {
      const items: V2SidebarItem[] = [];
      if (showHR) {
        items.push({
          id: "employees-management",
          label: t("nav.items.erpEmployees", "Nhân sự"),
          icon: UserSquare2,
          href: "/employees-management",
        });
      }
      if (canReadAttendance) {
        items.push({
          id: "attendance-management",
          label: t("nav.items.attendance", "Chấm công"),
          icon: CalendarCheck,
          href: "/attendance-management",
        });
      }
      if (canReadPayroll) {
        items.push({
          id: "payroll-finance",
          label: t("nav.items.payroll", "Tính lương"),
          icon: Banknote,
          href: "/payroll-finance",
        });
      }
      if (canReadInsurance) {
        items.push({
          id: "social-insurance-finance",
          label: t("nav.items.socialInsurance", "Bảo hiểm xã hội"),
          icon: ShieldCheck,
          href: "/social-insurance-finance",
        });
      }
      if (canReadAttachments) {
        items.push({
          id: "file-attachments",
          label: t("nav.items.attachments", "Tệp đính kèm"),
          icon: Paperclip,
          href: "/file-attachments",
        });
      }
      if (items.length > 0) {
        sections.push({
          id: "sec-admin",
          label: t("nav.sections.admin", "QUẢN TRỊ"),
          items,
        });
      }
    }

    // 9.5 Cá nhân
    if (showPersonal) {
      sections.push({
        id: "sec-personal",
        label: t("nav.sections.personal", "CÁ NHÂN"),
        items: [
          {
            id: "my-payslips",
            label: t("nav.items.myPayslips", "Phiếu lương của tôi"),
            icon: ReceiptText,
            href: "/my-payslips",
          },
          {
            id: "loans",
            label: t("nav.items.loans", "Khoản vay & Dòng tiền"),
            icon: Calculator,
            href: "/loans-tool",
          },
          {
            id: "spreadsheet-personal",
            label: t("nav.items.spreadsheetPersonal", "Bảng tính cá nhân"),
            icon: FileSpreadsheet,
            href: "/spreadsheet-personal",
          },
        ],
      });
    }

    // 10. Thiết lập
    if (showSettings) {
      const items: V2SidebarItem[] = [];

      // 10.1 Hộp thư (Direct item tiện ích hệ thống)
      if (canReadEmailInbox && isAdminEmail) {
        items.push({
          id: "email-inbox",
          label: t("nav.items.emailInbox", "Hộp thư"),
          icon: Mail,
          href: "/email-inbox",
        });
      }

      // 10.2 Sub-Group: Quản lý truy cập & bảo mật
      const accessChildren: V2SidebarItem[] = [];
      if (canManageAdminUsers) {
        accessChildren.push({
          id: "users-management",
          label: t("nav.items.users", "Quản lý người dùng"),
          icon: Users,
          href: "/users-management",
        });
      }
      if (canReadAdminUsers) {
        accessChildren.push({
          id: "permission",
          label: t("nav.items.phanquyen", "Phân quyền & Vai trò"),
          icon: Shield,
          href: "/permission",
        });
      }
      if (canReadActivityLogs) {
        accessChildren.push({
          id: "erp-activity-logs",
          label: isAdminEmail
            ? t("nav.items.activitylogOld", "Nhật ký hoạt động (cũ)")
            : t("nav.items.activitylog", "Nhật ký hoạt động"),
          icon: FileText,
          href: "/erp-activity-logs",
        });
        if (isAdminEmail) {
          accessChildren.push({
            id: "audit-logs-v2",
            label: t("nav.items.auditLogsV2", "Nhật ký hoạt động"),
            icon: FileText,
            href: "/audit-logs-v2",
          });
        }
      }
      if (accessChildren.length > 0) {
        items.push({
          id: "sub-access-control",
          label: t("nav.items.erpAccessControl", "Quản lý truy cập"),
          icon: Shield,
          href: accessChildren[0]?.href ?? "/users-management",
          children: accessChildren,
        });
      }

      // 10.3 Sub-Group: Danh mục & Thiết lập chung
      const catalogChildren: V2SidebarItem[] = [];
      if (canReadAdminUsers) {
        catalogChildren.push({
          id: "settings-branch",
          label: t("thietlap.tabs.chi-nhanh", "Danh mục Chi nhánh"),
          icon: Building2,
          href: "/settings-branch",
        });
      }
      if (canReadBankStatements) {
        catalogChildren.push({
          id: "settings-bank",
          label: t("thietlap.tabs.ngan-hang", "Danh mục Ngân hàng"),
          icon: Landmark,
          href: "/settings-bank",
        });
      }
      if (canReadCashStatements) {
        catalogChildren.push({
          id: "settings-cash-fund",
          label: t("thietlap.tabs.quy", "Danh mục Quỹ"),
          icon: Banknote,
          href: "/settings-cash-fund",
        });
      }
      if (canReadSysTags) {
        catalogChildren.push({
          id: "sys-tags",
          label: t("nav.items.sysTags", "Quản lý thẻ"),
          icon: Settings,
          href: "/sys-tags",
        });
      }
      if (canReadCustomFields) {
        catalogChildren.push({
          id: "custom-fields",
          label: t("nav.items.customFields", "Trường tùy chỉnh"),
          icon: Sliders,
          href: "/custom-fields",
        });
      }
      if (canReadCheckTemplates) {
        catalogChildren.push({
          id: "vehicle-check-settings",
          label: t("nav.items.vehicleCheckSettings", "Cấu hình tiếp nhận xe"),
          icon: ClipboardList,
          href: "/vehicle-check-settings",
        });
      }
      if (catalogChildren.length > 0) {
        items.push({
          id: "sub-general-settings",
          label: t("nav.items.catalog", "Thiết lập chung"),
          icon: Settings,
          href: catalogChildren[0]?.href ?? "/settings-branch",
          children: catalogChildren,
        });
      }

      if (items.length > 0) {
        sections.push({
          id: "sec-settings",
          label: t("nav.sections.settings", "HỆ THỐNG"),
          items,
        });
      }
    }

    return sections;
  }, [
    canReadDashboard,
    showSales,
    canReadSalesReports,
    canReadSalesOrders,
    canReadCustomers,
    showPurchasing,
    canReadPurchasingReports,
    canReadPurchasing,
    canReadSuppliers,
    showInventory,
    canReadInventoryItems,
    canReadInventoryVouchers,
    showManufacturing,
    canReadBom,
    canReadProduction,
    showGarage,
    canReadGarageProcurementRequests,
    canReadGaragePurchaseOrders,
    canReadGarageCases,
    canReadGarageWorkshop,
    canReadGarageStockVouchers,
    canReadGarageStockLedger,
    canReadGarageCashflow,
    canReadGarageDebts,
    canReadGarageOpex,
    canReadVinfast,
    showAccounting,
    showCashflow,
    canReadInvoices,
    canReadDebts,
    canReadJournalEntries,
    canReadProcurementOrders,
    canReadFixedAssets,
    canReadAccountingConfigs,
    showOpex,
    showPersonal,
    showAdmin,
    showHR,
    canReadAttendance,
    canReadPayroll,
    canReadInsurance,
    canReadAttachments,
    showSettings,
    canReadEmailInbox,
    isAdminEmail,
    canReadAdminUsers,
    canManageAdminUsers,
    canReadActivityLogs,
    canReadBankStatements,
    canReadCashStatements,
    canReadSysTags,
    canReadCustomFields,
    t,
  ]);
}
