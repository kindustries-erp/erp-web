import { useMemo } from "react";
import type { ReactNode } from "react";
import type { PageKey } from "@/shared/types";
import { useT } from "@/core/i18n";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useHasPermission } from "@/shared/hooks/useHasPermission";
import { ErpResource, ErpAction } from "@/modules/system/types/rbac";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { resolveLandingPage } from "@/v2/app/layouts/v2-app-layout/navigation";
import { isAdminEmail as checkAdminEmail } from "@/v2/shared/utils/v2AdminEmail";
import {
  Banknote,
  CalendarCheck,
  Home,
  Boxes,
  Users,
  FileText,
  Building2,
  Layers,
  Network,
  Factory,
  Shield,
  Receipt,
  ReceiptText,
  ShieldCheck,
  Package,
  LayoutDashboard,
  Wallet,
  Settings,
  UserSquare2,
  Car,
  Paperclip,
  Mail,
  Target,
  PackageCheck,
  ClipboardList,
  Calculator,
  FileSpreadsheet,
} from "lucide-react";

export interface NavSearchItem {
  key: PageKey;
  label: string;
  group?: string;
  section: string;
  keywords?: string[];
  icon: ReactNode;
}

export function useNavItems(): NavSearchItem[] {
  const t = useT();
  const { employee, impersonation, effectivePermissions } = useAuthStore();
  const isAdminEmail = checkAdminEmail(employee?.email);
  const isImpersonating = Boolean(impersonation?.active);

  const canReadDashboard = useHasPermission(
    ErpResource.DASHBOARD,
    ErpAction.READ,
  );
  const canReadAttachments = useHasPermission(
    ErpResource.ATTACHMENTS,
    ErpAction.READ,
  );

  // Cùng quy tắc với menu và trang đích sau đăng nhập.
  const hasHome =
    resolveLandingPage(effectivePermissions ?? [], employee?.email) === "home";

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

  const canReadInventoryItems = useHasPermission(
    ErpResource.INVENTORY_ITEMS,
    ErpAction.READ,
  );
  const canReadInventoryVouchers = useHasPermission(
    ErpResource.INVENTORY_VOUCHERS,
    ErpAction.READ,
  );

  const canReadVinfast = useHasPermission(ErpResource.VINFAST, ErpAction.READ);

  const canReadBom = useHasPermission(ErpResource.BOM, ErpAction.READ);
  const canReadProduction = useHasPermission(
    ErpResource.PRODUCTION,
    ErpAction.READ,
  );
  const canReadGarage = useHasPermission(ErpResource.GARAGE, ErpAction.READ);
  const canReadGarageProcurementRequests = useHasPermission(
    ErpResource.GARAGE_PROCUREMENT_REQUESTS,
    ErpAction.READ,
  );
  const canReadGarageCashflow = useHasPermission(
    ErpResource.GARAGE_CASHFLOW,
    ErpAction.READ,
  );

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
  const canReadCashflow = canReadBankStatements || canReadCashStatements;
  const showAccounting =
    canReadInvoices ||
    canReadDebts ||
    canReadCashflow ||
    canReadJournalEntries ||
    canReadFixedAssets ||
    canReadAccountingConfigs;

  const canReadEmployees = useHasPermission(
    ErpResource.EMPLOYEES,
    ErpAction.READ,
  );
  const showHR = canReadEmployees;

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
  const canReadVatRates = useV2HasPermission({
    collection: V2ErpResource.COMPANY_PROFILE,
    action: V2ErpAction.READ,
  });
  const canReadSysTags = useHasPermission(ErpResource.SYS_TAGS, ErpAction.READ);
  const canReadEmailInbox = useHasPermission(
    ErpResource.EMAIL_INGEST,
    ErpAction.READ,
  );

  const showSettingsGeneral =
    canReadAdminUsers ||
    canReadSysTags ||
    canReadBankStatements ||
    canReadCashStatements;

  return useMemo(() => {
    const items: NavSearchItem[] = [];

    // 1. Dashboard
    if (canReadDashboard) {
      items.push({
        key: "dashboard",
        label: t("nav.items.dashboard"),
        section: t("nav.items.dashboard"),
        keywords: ["dashboard", "tong quan"],
        icon: <LayoutDashboard className="w-4 h-4" />,
      });
    }

    // 2. Sales
    const salesSection = t("nav.sections.sales");
    if (canReadSalesReports) {
      items.push({
        key: "sales-report-dashboard",
        label: t("nav.items.salesReportDashboard"),
        section: salesSection,
        keywords: ["sales", "bao cao ban hang", "doanh thu"],
        icon: <LayoutDashboard className="w-4 h-4" />,
      });
    }
    if (canReadSalesOrders) {
      items.push({
        key: "erp-sales-orders",
        label: t("nav.items.erpSalesOrders"),
        section: salesSection,
        keywords: ["sales orders", "don ban hang", "ban hang"],
        icon: <Boxes className="w-4 h-4" />,
      });
    }
    if (canReadCustomers) {
      items.push({
        key: "erp-customers",
        label: t("nav.items.customers"),
        section: salesSection,
        keywords: ["customers", "khach hang", "doi tac", "partner"],
        icon: <Users className="w-4 h-4" />,
      });
    }
    if (canReadSalesOrders) {
      items.push({
        key: "after-sales",
        label: t("nav.items.afterSales"),
        section: salesSection,
        keywords: ["bao hanh", "hau mai", "after sales"],
        icon: <Shield className="w-4 h-4" />,
      });
    }

    // 3. Purchasing
    const purchasingSection = t("nav.sections.purchasing");
    if (canReadPurchasingReports) {
      items.push({
        key: "purchasing-report-dashboard",
        label: t("nav.items.purchasingReportDashboard"),
        section: purchasingSection,
        keywords: ["purchasing", "bao cao mua hang", "mua hang"],
        icon: <LayoutDashboard className="w-4 h-4" />,
      });
    }
    if (canReadPurchasing) {
      items.push({
        key: "purchasing",
        label: t("nav.items.purchasing"),
        section: purchasingSection,
        keywords: ["purchase orders", "don mua hang", "po"],
        icon: <FileText className="w-4 h-4" />,
      });
    }
    if (canReadProcurementOrders) {
      items.push({
        key: "procurement-orders-erp",
        label: t("nav.items.procurementOrdersErp"),
        section: purchasingSection,
        keywords: ["don mua chung", "mua tai san", "ccdc", "purchase order"],
        icon: <FileText className="w-4 h-4" />,
      });
    }
    if (canReadSuppliers) {
      items.push({
        key: "erp-suppliers",
        label: t("nav.items.suppliers"),
        section: purchasingSection,
        keywords: ["suppliers", "nha cung cap", "vendor", "doi tac"],
        icon: <Building2 className="w-4 h-4" />,
      });
    }

    // 4. Inventory (Kho)
    const inventorySection = t("nav.sections.inventory");
    if (canReadInventoryItems) {
      items.push({
        key: "inventory-dashboard",
        label: t("nav.items.inventoryDashboard"),
        section: inventorySection,
        keywords: ["kho", "tong quan kho", "inventory"],
        icon: <LayoutDashboard className="w-4 h-4" />,
      });
    }
    if (canReadInventoryVouchers) {
      items.push({
        key: "erp-inventory-vouchers",
        label: t("nav.items.erpInventoryVouchers"),
        section: inventorySection,
        keywords: ["kho", "chung tu kho", "nhap kho", "xuat kho", "vouchers"],
        icon: <FileText className="w-4 h-4" />,
      });
    }
    if (canReadInventoryItems) {
      items.push({
        key: "erp-inventory-stock",
        label: t("nav.items.erpInventoryStock"),
        section: inventorySection,
        keywords: ["kho", "ton kho", "stock", "hang hoa"],
        icon: <Package className="w-4 h-4" />,
      });
    }
    if (canReadInventoryItems) {
      items.push({
        key: "erp-inventory-tracking",
        label: t("nav.items.erpInventoryTrackingGroup"),
        section: inventorySection,
        keywords: [
          "kho",
          "theo doi hang hoa",
          "dinh danh",
          "phu tung",
          "parts",
          "lo",
          "lot",
          "custom",
        ],
        icon: <Layers className="w-4 h-4" />,
      });
    }

    // 5. Manufacturing (Sản xuất / Xưởng)
    const manufacturingSection = t("nav.sections.manufacturing");
    if (canReadBom) {
      items.push({
        key: "erp-bom",
        label: t("nav.items.erpBom"),
        section: manufacturingSection,
        keywords: ["bom", "dinh muc", "nguyen vat lieu", "san xuat"],
        icon: <Network className="w-4 h-4" />,
      });
    }
    if (canReadProduction) {
      items.push({
        key: "erp-production",
        label: t("nav.items.erpProduction"),
        section: manufacturingSection,
        keywords: ["san xuat", "production", "lenh san xuat"],
        icon: <Factory className="w-4 h-4" />,
      });
    }
    if (canReadProduction || canReadInventoryItems) {
      items.push({
        key: "erp-finished-goods",
        label: t("nav.items.erpFinishedGoods", "Thành phẩm"),
        section: manufacturingSection,
        keywords: [
          "san xuat",
          "thanh pham",
          "xe",
          "vin",
          "khung",
          "may",
          "finished goods",
        ],
        icon: <PackageCheck className="w-4 h-4" />,
      });
    }

    // 6. Accounting (Kế toán)
    const accountingSection = t("nav.sections.accounting");
    if (
      isAdminEmail &&
      (canReadCashflow || canReadBankStatements || canReadCashStatements)
    ) {
      items.push({
        key: "cashflow-legacy",
        label: t("nav.items.cashflow"),
        section: accountingSection,
        keywords: [
          "dong tien",
          "dòng tiền",
          "cashflow",
          "sao ke",
          "sao kê",
          "ngan hang",
          "ngân hàng",
          "bank statement",
          "so quy",
          "sổ quỹ",
          "tien mat",
          "tiền mặt",
          "tong quan dong tien",
          "tổng quan dòng tiền",
        ],
        icon: <Wallet className="w-4 h-4" />,
      });
    }
    if (canReadInvoices) {
      items.push({
        key: "erp-invoices",
        label: t("nav.items.erpInvoices"),
        section: accountingSection,
        keywords: [
          "hoa don",
          "hóa đơn",
          "invoices",
          "vat",
          "ban ra",
          "mua vao",
          "tong quan",
          "nhap",
          "gdt",
        ],
        icon: <Receipt className="w-4 h-4" />,
      });
    }
    if (canReadDebts) {
      items.push({
        key: "invoice-debts",
        label: t("nav.items.partnerDebts", "Công nợ theo đối tượng"),
        section: accountingSection,
        keywords: [
          "cong no theo doi tuong",
          "công nợ theo đối tượng",
          "partner debts",
          "debts by partner",
          "chi tiet theo doi tuong",
          "chi tiết theo đối tượng",
          "doi tuong",
          "đối tượng",
          "partner details",
          "so doi tuong",
          "sổ đối tượng",
          "giao dich",
          "giao dịch",
          "cong no",
          "công nợ",
          "debts",
          "khach hang",
          "nha cung cap",
          "phai thu",
          "phai tra",
          "receivable",
          "payable",
          "tuoi no",
          "hoa don",
        ],
        icon: <ReceiptText className="w-4 h-4" />,
      });
    }
    if (canReadBankStatements && isAdminEmail) {
      items.push({
        key: "opex",
        label: t("nav.items.operatingExpenses", "Chi phí vận hành"),
        section: accountingSection,
        keywords: [
          "chi phi van hanh",
          "chi phi",
          "operating expenses",
          "opex",
          "budget",
          "ngan sach",
          "dinh ky",
          "ke toan",
        ],
        icon: <Target className="w-4 h-4" />,
      });
    }
    if (showAccounting) {
      if (canReadJournalEntries) {
        items.push({
          key: "journal-entries-finance",
          label: t("nav.items.journalV2"),
          section: accountingSection,
          keywords: [
            "nhat ky chung",
            "cho duyet",
            "so cai",
            "ke toan",
            "journal",
            "ledger",
          ],
          icon: <FileText className="w-4 h-4" />,
        });
      }
      if (canReadJournalEntries || canReadCashflow) {
        items.push({
          key: "financial-statements-finance",
          label: t("nav.items.financialStatementsV2"),
          section: accountingSection,
          keywords: [
            "bao cao tai chinh",
            "can doi",
            "b01",
            "b02",
            "b03",
            "ket qua kinh doanh",
            "luu chuyen tien te",
          ],
          icon: <FileText className="w-4 h-4" />,
        });
      }
      if (canReadFixedAssets) {
        items.push({
          key: "fixed-assets-finance",
          label: t("nav.items.fixedAssets"),
          section: accountingSection,
          keywords: [
            "tai san co dinh",
            "tscd",
            "ccdc",
            "cong cu dung cu",
            "khau hao",
            "phan bo",
          ],
          icon: <Layers className="w-4 h-4" />,
        });
      }
      if (canReadAccountingConfigs) {
        items.push({
          key: "posting-rules-finance",
          label: t("nav.items.postingRules"),
          section: accountingSection,
          keywords: ["quy tac hach toan", "posting rules"],
          icon: <Layers className="w-4 h-4" />,
        });
        items.push({
          key: "settings-accounts",
          label: t("nav.items.catalogAccounts"),
          section: accountingSection,
          keywords: ["tai khoan", "he thong tai khoan", "chart of accounts"],
          icon: <Layers className="w-4 h-4" />,
        });
      }
    }

    // 7. Admin (Quản trị)
    const adminSection = t("nav.sections.admin");
    if (showHR) {
      items.push({
        key: "employees-management",
        label: t("nav.items.erpEmployees"),
        section: adminSection,
        keywords: ["nhan vien", "nhan su", "employees", "staff", "hr"],
        icon: <UserSquare2 className="w-4 h-4" />,
      });
    }
    if (canReadAttendance) {
      items.push({
        key: "attendance-management",
        label: t("nav.items.attendance"),
        section: adminSection,
        keywords: ["cham cong", "bang cong", "attendance", "timesheet"],
        icon: <CalendarCheck className="w-4 h-4" />,
      });
    }
    if (canReadPayroll) {
      items.push({
        key: "payroll-finance",
        label: t("nav.items.payroll"),
        section: adminSection,
        keywords: ["tinh luong", "bang luong", "payroll", "salary"],
        icon: <Banknote className="w-4 h-4" />,
      });
    }
    if (canReadInsurance) {
      items.push({
        key: "social-insurance-finance",
        label: t("nav.items.socialInsurance"),
        section: adminSection,
        keywords: ["bhxh", "bao hiem xa hoi", "c12", "social insurance"],
        icon: <ShieldCheck className="w-4 h-4" />,
      });
    }
    if (canReadAttachments) {
      items.push({
        key: "file-attachments",
        label: t("nav.items.attachments"),
        section: adminSection,
        keywords: ["tai lieu", "dinh kem", "attachments", "files"],
        icon: <Paperclip className="w-4 h-4" />,
      });
    }

    // 8. Garage
    const garageSection = t("nav.sections.garage", "GARAGE");
    if (canReadGarage) {
      items.push({
        key: "garage-cases-legacy",
        label: t("nav.items.garageCasesLegacy", "Hoạt động garage (legacy)"),
        section: garageSection,
        keywords: [
          "garage",
          "tong quan garage",
          "dashboard",
          "phieu dich vu",
          "so bao gia",
          "sua chua",
          "xuong",
        ],
        icon: <Car className="w-4 h-4" />,
      });
    }
    if (canReadGarageCashflow) {
      items.push({
        key: "garage-cashflow-legacy",
        label: t("nav.items.garageCashflowLegacy", "Thu chi garage (legacy)"),
        section: garageSection,
        keywords: [
          "garage",
          "thu chi garage",
          "thu chi xuong",
          "thu chi xưởng",
          "dong tien xuong",
          "dòng tiền xưởng",
          "so quy",
          "sổ quỹ",
          "garage cashflow",
          "phieu thu",
          "phieu chi",
        ],
        icon: <Wallet className="w-4 h-4" />,
      });
    }
    if (canReadGarage) {
      items.push({
        key: "garage-debts-legacy",
        label: t("nav.items.garageDebtsLegacy", "Công nợ garage (legacy)"),
        section: garageSection,
        keywords: [
          "garage",
          "cong no",
          "cong no garage",
          "khach hang",
          "doi tac",
          "phai thu",
          "phai tra",
          "tuoi no",
        ],
        icon: <Users className="w-4 h-4" />,
      });
      items.push({
        key: "garage-opex-legacy",
        label: t(
          "nav.items.garageOpexLegacy",
          "Chi phí vận hành Garage (legacy)",
        ),
        section: garageSection,
        keywords: [
          "garage",
          "chi phi van hanh garage",
          "opex",
          "luong",
          "mat bang",
          "hoa hong",
          "chi phi",
        ],
        icon: <ReceiptText className="w-4 h-4" />,
      });
    }
    if (canReadGarageProcurementRequests) {
      items.push({
        key: "garage-procurement",
        label: t("nav.items.garageProcurement", "Mua hàng Garage"),
        section: garageSection,
        keywords: [
          "garage",
          "de nghi mua hang",
          "đề nghị mua hàng",
          "de nghi mua hang garage",
          "đề nghị mua hàng garage",
          "pr garage",
          "mua hang garage",
          "mua hàng garage",
          "phu tung",
          "phụ tùng",
        ],
        icon: <ClipboardList className="w-4 h-4" />,
      });
    }

    // 8.1 Vinfast
    const vinfastSection = t("nav.sections.vinfast");
    const vinfastPartsGroup = t("nav.items.vinfastPartsGroup");
    if (canReadVinfast) {
      items.push({
        key: "vinfast-parts-stock",
        label: t("nav.items.vinfastPartsGroup", "Phụ tùng Vinfast"),
        group: vinfastPartsGroup,
        section: vinfastSection,
        keywords: [
          "vinfast",
          "phu tung",
          "tong quan",
          "dashboard",
          "ton kho",
          "oto",
          "xe may",
        ],
        icon: <Package className="w-4 h-4" />,
      });
    }

    // 8.5 Personal (Cá nhân) — mở cho mọi user, ẩn khi đang đăng nhập hộ
    if (!isImpersonating) {
      const personalSection = t("nav.sections.personal", "CÁ NHÂN");
      items.push({
        key: "loans",
        label: t("nav.items.loans", "Khoản vay & Dòng tiền"),
        section: personalSection,
        keywords: [
          "vay",
          "khoan vay",
          "lai suat",
          "ca nhan",
          "loans",
          "personal",
        ],
        icon: <Calculator className="w-4 h-4" />,
      });
      items.push({
        key: "my-payslips",
        label: t("nav.items.myPayslips"),
        section: personalSection,
        keywords: ["phieu luong", "luong cua toi", "payslip", "ca nhan"],
        icon: <ReceiptText className="w-4 h-4" />,
      });
      items.push({
        key: "spreadsheet-personal",
        label: t("nav.items.spreadsheetPersonal", "Bảng tính cá nhân"),
        section: personalSection,
        keywords: [
          "bang tinh",
          "excel",
          "spreadsheet",
          "cong thuc",
          "ca nhan",
          "personal",
        ],
        icon: <FileSpreadsheet className="w-4 h-4" />,
      });
    }

    // 9. Settings (Hệ thống & Cài đặt)
    const settingsSection = t("nav.sections.settings");
    const accessGroup = t("nav.items.erpAccessControl");
    const catalogGroup = t("nav.items.catalog");

    if (canReadEmailInbox && isAdminEmail) {
      items.push({
        key: "email-inbox",
        label: t("nav.items.emailInbox"),
        section: settingsSection,
        keywords: ["email", "hop thu", "mail", "inbox"],
        icon: <Mail className="w-4 h-4" />,
      });
    }
    if (canManageAdminUsers) {
      items.push({
        key: "users-management",
        label: t("nav.items.users"),
        group: accessGroup,
        section: settingsSection,
        keywords: ["nguoi dung", "users", "tai khoan"],
        icon: <Shield className="w-4 h-4" />,
      });
    }
    if (canReadAdminUsers) {
      items.push({
        key: "permission",
        label: t("nav.items.phanquyen"),
        group: accessGroup,
        section: settingsSection,
        keywords: ["phan quyen", "vai tro", "permissions", "roles"],
        icon: <Shield className="w-4 h-4" />,
      });
    }
    if (canReadActivityLogs) {
      items.push({
        key: "erp-activity-logs",
        label: t("nav.items.activitylog"),
        group: accessGroup,
        section: settingsSection,
        keywords: ["nhat ky hoat dong", "activity logs", "audit", "lich su"],
        icon: <Shield className="w-4 h-4" />,
      });
    }
    if (showSettingsGeneral && canReadAdminUsers) {
      items.push({
        key: "settings-branch",
        label: t("thietlap.tabs.chi-nhanh"),
        group: catalogGroup,
        section: settingsSection,
        keywords: ["chi nhanh", "branch", "thiet lap", "cai dat"],
        icon: <Settings className="w-4 h-4" />,
      });
    }
    if (showSettingsGeneral && canReadBankStatements) {
      items.push({
        key: "settings-bank",
        label: t("thietlap.tabs.ngan-hang"),
        group: catalogGroup,
        section: settingsSection,
        keywords: ["ngan hang", "bank", "tai khoan ngan hang", "thiet lap"],
        icon: <Settings className="w-4 h-4" />,
      });
    }
    if (showSettingsGeneral && canReadCashStatements) {
      items.push({
        key: "settings-cash-fund",
        label: t("thietlap.tabs.quy"),
        group: catalogGroup,
        section: settingsSection,
        keywords: ["quy tien mat", "tien mat", "cash fund", "thiet lap"],
        icon: <Settings className="w-4 h-4" />,
      });
    }
    if (showSettingsGeneral && canReadSysTags) {
      items.push({
        key: "sys-tags",
        label: t("nav.items.sysTags"),
        group: catalogGroup,
        section: settingsSection,
        keywords: ["tags", "the", "quan ly the", "thiet lap"],
        icon: <Settings className="w-4 h-4" />,
      });
    }
    if (
      canReadInvoices ||
      canReadBankStatements ||
      canReadBom ||
      canReadInventoryItems ||
      canReadInventoryVouchers
    ) {
      items.push({
        key: "custom-fields",
        label: t("nav.items.customFields", "Trường tùy chỉnh"),
        group: catalogGroup,
        section: settingsSection,
        keywords: [
          "truong tuy chinh",
          "custom fields",
          "cau hinh kho",
          "uom",
          "don vi tinh",
          "loai item",
          "tracking policy",
          "thuoc tinh",
        ],
        icon: <Settings className="w-4 h-4" />,
      });
    }

    if (canReadVatRates) {
      items.push({
        key: "vat-rate-settings",
        label: t("nav.items.vatRateSettings", "Thuế suất VAT"),
        group: catalogGroup,
        section: settingsSection,
        keywords: ["vat", "thue", "thue suat", "thue gtgt", "tax rate"],
        icon: <Settings className="w-4 h-4" />,
      });
    }

    if (hasHome) {
      items.unshift({
        key: "home",
        label: t("nav.items.home", "Trang chủ"),
        section: t("nav.items.home", "Trang chủ"),
        keywords: ["home", "trang chu", "so do quy trinh"],
        icon: <Home className="w-4 h-4" />,
      });
    }

    return items;
  }, [
    t,
    hasHome,
    canReadDashboard,
    canReadAttachments,
    canReadSalesOrders,
    canReadCustomers,
    canReadSalesReports,
    canReadPurchasing,
    canReadSuppliers,
    canReadPurchasingReports,
    canReadInventoryItems,
    canReadInventoryVouchers,
    canReadVinfast,
    isAdminEmail,
    canReadBom,
    canReadProduction,
    canReadGarage,
    canReadInvoices,
    canReadBankStatements,
    canReadCashflow,
    canReadJournalEntries,
    canReadProcurementOrders,
    canReadFixedAssets,
    canReadAccountingConfigs,
    isImpersonating,
    showAccounting,
    showHR,
    canReadAttendance,
    canReadPayroll,
    canReadInsurance,
    canReadAdminUsers,
    canManageAdminUsers,
    canReadActivityLogs,
    canReadSysTags,
    canReadVatRates,
    canReadEmailInbox,
    showSettingsGeneral,
  ]);
}
