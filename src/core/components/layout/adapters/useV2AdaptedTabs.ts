import { useMemo } from "react";
import {
  CalendarCheck,
  Home,
  ClipboardList,
  Calculator,
  FileSpreadsheet,
  Contact,
  Warehouse,
  Workflow,
  MessageSquareText,
  ClipboardCheck,
  Percent,
  ShieldCheck,
} from "lucide-react";
import { useAppStore, STATIC_TABS } from "@/core/config/appStore";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import type { PageKey } from "@/shared/types";
import { pageToUrl } from "@/shared/utils/pageUrl";
import { useT } from "@/core/i18n";
import { isAdminEmail as checkAdminEmail } from "@/v2/shared/utils/v2AdminEmail";
import {
  type V2TabEntry,
  type V2TabItemData,
  LayoutDashboard,
  Boxes,
  Users,
  FileText,
  Building2,
  Layers,
  Car,
  Network,
  Factory,
  Package,
  Barcode,
  ReceiptText,
  Shield,
  Target,
  PackageCheck,
  Wallet,
  Settings,
  UserSquare2,
  Paperclip,
  Mail,
  Sliders,
  Landmark,
  Banknote,
  type V2IconType as LucideIcon,
} from "@/v2/shared/components";

const TAB_ICONS: Partial<Record<PageKey, LucideIcon>> = {
  home: Home,
  dashboard: LayoutDashboard,
  opex: Target,
  "erp-sales-orders": Boxes,
  "erp-customers": Users,
  "after-sales": Shield,
  purchasing: FileText,
  "erp-suppliers": Building2,
  "inventory-dashboard": LayoutDashboard,
  "erp-inventory-stock": Package,
  "erp-inventory-tracking": Barcode,
  "erp-inventory-vouchers": ReceiptText,
  "erp-bom": Network,
  "erp-production": Factory,
  "erp-finished-goods": PackageCheck,
  workflow: Workflow,
  "garage-dashboard": LayoutDashboard,
  "garage-cases-legacy": Car,
  "cases-garage": Car,
  "garage-procurement": ClipboardList,
  "garage-stock-vouchers": Package,
  "garage-stock-balances": Warehouse,
  "garage-items": Boxes,
  "garage-opex-legacy": ReceiptText,
  "garage-opex": ReceiptText,
  "cashflow-garage": Wallet,
  "garage-cashflow-legacy": Wallet,
  "garage-customers": Users,
  "garage-partners": Users,
  "garage-debts-legacy": Users,
  "invoice-debts": ReceiptText,
  "vinfast-parts-stock": Package,
  "cashflow-legacy": Wallet,
  "cashflow-management": Wallet,
  loans: Calculator,
  "spreadsheet-personal": FileSpreadsheet,
  "erp-invoices": ReceiptText,
  "journal-entry": FileText,
  "settings-accounts": Layers,
  "posting-rules-finance": Layers,
  "journal-entries-finance": FileText,
  "financial-statements-finance": FileText,
  "procurement-orders-erp": FileText,
  "fixed-assets-finance": Layers,
  "employees-management": UserSquare2,
  "attendance-management": CalendarCheck,
  "payroll-finance": Banknote,
  "social-insurance-finance": ShieldCheck,
  "my-payslips": ReceiptText,
  "file-attachments": Paperclip,
  approvals: ClipboardCheck,
  "email-inbox": Mail,
  "users-management": Users,
  permission: Shield,
  "erp-permissions-core": Shield,
  "erp-activity-logs": FileText,
  "settings-branch": Building2,
  "settings-bank": Landmark,
  "settings-cash-fund": Banknote,
  "sys-tags": Settings,
  "custom-fields": Sliders,
  "vat-rate-settings": Percent,
  "vehicle-check-settings": ClipboardList,
  "garage-customer-profiles": Contact,
  "garage-customer-care": MessageSquareText,
  "customers-v2": Users,
  "suppliers-v2": Building2,
  "invoices-finance": ReceiptText,
  "audit-logs-v2": FileText,
  "admin-dashboard-v2": LayoutDashboard,
};

export function useV2AdaptedTabs(): {
  tabs: V2TabEntry[];
  activeTabId: string;
  handleTabSelect: (instanceId: string) => void;
  handleTabClose: (instanceId: string) => void;
  handleTabPinToggle: (instanceId: string) => void;
  handleTabOpenExternal: (instanceId: string) => void;
  handleTabsReorder: (newTabs: V2TabItemData[]) => void;
} {
  const {
    openTabs,
    currentInstanceId,
    navigate,
    closeTab,
    togglePinTab,
    setTabOrder,
  } = useAppStore();
  const t = useT();
  const isAdminEmail = checkAdminEmail(useAuthStore((s) => s.employee?.email));

  const tabLabel = (key: PageKey): string => {
    switch (key) {
      case "home":
        return t("nav.items.home", "Trang chủ");
      case "workflow":
        return t("nav.items.workflow", "Quy trình");
      case "dashboard":
        return t("nav.items.dashboard", "Tổng quan");
      case "erp-sales-orders":
        return t("nav.items.erpSalesOrders", "Đơn bán hàng");
      case "erp-customers":
        return isAdminEmail
          ? t("nav.items.customersOld", "Khách hàng (cũ)")
          : t("nav.items.customers", "Khách hàng");
      case "after-sales":
        return t("nav.items.afterSales", "Sau bán hàng");
      case "purchasing":
        return t("nav.items.purchasing", "Mua hàng");
      case "erp-suppliers":
        return isAdminEmail
          ? t("nav.items.suppliersOld", "Nhà cung cấp (cũ)")
          : t("nav.items.suppliers", "Nhà cung cấp");
      case "inventory-dashboard":
        return t("nav.items.inventoryDashboard", "Tổng quan kho");
      case "erp-inventory-stock":
        return t("nav.items.erpInventoryStock", "Tồn kho");
      case "erp-inventory-tracking":
        return t("nav.items.erpInventoryTrackingGroup", "Theo dõi hàng hoá");
      case "erp-inventory-vouchers":
        return t("nav.items.erpInventoryVouchers", "Chứng từ kho");
      case "erp-bom":
        return t("nav.items.erpBom", "Định mức BOM");
      case "erp-production":
        return t("nav.items.erpProduction", "Lệnh sản xuất");
      case "erp-finished-goods":
        return t("nav.items.erpFinishedGoods", "Thành phẩm");
      case "cases-garage":
        return t("nav.items.garageCases", "Hoạt động garage");
      case "garage-dashboard":
      case "garage-cases-legacy":
        return t("nav.items.garageCasesLegacy", "Hoạt động garage (legacy)");
      case "garage-procurement":
        return t("nav.items.garageProcurement", "Mua hàng Garage");
      case "garage-stock-vouchers":
        return t("nav.items.garageStockVouchers", "Chứng từ kho Garage");
      case "garage-stock-balances":
        return t("nav.items.garageStockBalances", "Tồn kho Garage");
      case "garage-items":
        return t("nav.items.garageItems", "Danh mục hàng Garage");
      case "garage-cashflow-legacy":
        return t("nav.items.garageCashflowLegacy", "Thu chi garage (legacy)");
      case "garage-debts-legacy":
        return t("nav.items.garageDebtsLegacy", "Công nợ garage (legacy)");
      case "cashflow-garage":
        return t("nav.items.garageCashflow", "Thu chi & công nợ");
      case "garage-opex-legacy":
        return t(
          "nav.items.garageOpexLegacy",
          "Chi phí vận hành Garage (legacy)",
        );
      case "garage-opex":
        return t("nav.items.garageOpex", "Chi phí vận hành Garage");
      case "vinfast-parts-stock":
        return t("nav.items.vinfastPartsGroup", "Phụ tùng Vinfast");
      case "cashflow-management":
        return t("nav.items.cashflowManagement", "Sao kê & sổ quỹ");
      case "cashflow-legacy":
        return t("nav.items.cashflow", "Dòng tiền (legacy)");
      case "loans":
        return t("nav.items.loans", "Khoản vay & Lãi suất");
      case "spreadsheet-personal":
        return t("nav.items.spreadsheetPersonal", "Bảng tính cá nhân");
      case "erp-invoices":
        return isAdminEmail
          ? t("nav.items.erpInvoicesLegacy", "Hóa đơn (legacy)")
          : t("nav.items.invoices", "Hóa đơn");
      case "invoice-debts":
        return t("nav.items.debts", "Công nợ");
      case "opex":
        return t("nav.items.opex", "Chi phí vận hành");
      case "journal-entry":
        return t("nav.items.journal", "Nhật ký chung");
      case "posting-rules-finance":
        return t("nav.items.postingRules", "Quy tắc hạch toán");
      case "journal-entries-finance":
        return t("nav.items.journalV2", "Nhật ký chung");
      case "financial-statements-finance":
        return t("nav.items.financialStatementsV2", "Báo cáo tài chính");
      case "procurement-orders-erp":
        return t("nav.items.procurementOrdersErp", "Đơn mua chung");
      case "fixed-assets-finance":
        return t("nav.items.fixedAssets", "Tài sản & công cụ dụng cụ");
      case "invoice-debts-finance":
        return t("nav.items.partnerDebts", "Công nợ");
      case "settings-accounts":
        return t("nav.items.accounts", "Hệ thống tài khoản");
      case "employees-management":
        return t("nav.items.erpEmployees", "Nhân sự");
      case "attendance-management":
        return t("nav.items.attendance", "Chấm công");
      case "payroll-finance":
        return t("nav.items.payroll", "Tính lương");
      case "social-insurance-finance":
        return t("nav.items.socialInsurance", "Bảo hiểm xã hội");
      case "my-payslips":
        return t("nav.items.myPayslips", "Phiếu lương của tôi");
      case "file-attachments":
        return t("nav.items.attachments", "Tệp đính kèm");
      case "approvals":
        return t("nav.items.approvals", "Chờ duyệt");
      case "email-inbox":
        return t("nav.items.emailInbox", "Hòm thư");
      case "users-management":
        return t("nav.items.users", "Người dùng");
      case "permission":
      case "erp-permissions-core":
        return t("nav.items.phanquyen", "Phân quyền");
      case "erp-activity-logs":
        return isAdminEmail
          ? t("nav.items.activitylogOld", "Nhật ký hoạt động (cũ)")
          : t("nav.items.activitylog", "Nhật ký hoạt động");
      case "settings-branch":
        return t("thietlap.tabs.chi-nhanh", "Chi nhánh");
      case "settings-bank":
        return t("thietlap.tabs.ngan-hang", "Tài khoản ngân hàng");
      case "settings-cash-fund":
        return t("thietlap.tabs.quy", "Quỹ tiền mặt");
      case "sys-tags":
        return t("nav.items.sysTags", "Tags");
      case "custom-fields":
        return t("nav.items.customFields", "Trường tùy chỉnh");
      case "vat-rate-settings":
        return t("nav.items.vatRateSettings", "Thuế suất VAT");
      case "vehicle-check-settings":
        return t("nav.items.vehicleCheckSettings", "Cấu hình tiếp nhận xe");
      case "garage-customer-profiles":
        return t("nav.items.garageCustomerProfiles", "Khách hàng garage");
      case "garage-customer-care":
        return t("nav.items.garageCustomerCare", "Chăm sóc khách Zalo");
      case "customers-v2":
        return t("nav.items.customersV2", "Khách hàng");
      case "suppliers-v2":
        return t("nav.items.suppliersV2", "Nhà cung cấp");
      case "invoices-finance":
        return t("nav.items.invoicesV2", "Hóa đơn");
      case "audit-logs-v2":
        return t("nav.items.auditLogsV2", "Nhật ký hoạt động");
      case "admin-dashboard-v2":
        return t("nav.items.adminDashboardV2", "Tổng quan Quản trị");
      default:
        return key;
    }
  };

  const tabs: V2TabEntry[] = useMemo(() => {
    const canCloseAny = openTabs.length > 1;
    return openTabs.map((tab) => {
      const isStatic = Boolean(STATIC_TABS[tab.pageKey]);
      const baseLabel = tabLabel(tab.pageKey);
      const label = tab.instanceIndex === 2 ? `${baseLabel} #2` : baseLabel;
      const Icon = TAB_ICONS[tab.pageKey] || FileText;

      return {
        id: tab.instanceId,
        label,
        icon: Icon,
        isPinned: Boolean(tab.pinned),
        isClosable: canCloseAny && !isStatic && !tab.pinned,
      };
    });
  }, [openTabs, t, isAdminEmail]);

  const handleTabSelect = (instanceId: string) => {
    const target = openTabs.find((t) => t.instanceId === instanceId);
    if (target) {
      navigate(target.pageKey, target.instanceIndex);
    }
  };

  const handleTabClose = (instanceId: string) => {
    closeTab(instanceId);
  };

  const handleTabPinToggle = (instanceId: string) => {
    togglePinTab(instanceId);
  };

  const handleTabOpenExternal = (instanceId: string) => {
    const target = openTabs.find((t) => t.instanceId === instanceId);
    if (target) {
      window.open(pageToUrl(target.pageKey), "_blank");
    }
  };

  const handleTabsReorder = (newTabs: V2TabItemData[]) => {
    setTabOrder(newTabs.map((t) => (t.id ?? t.key) || "").filter(Boolean));
  };

  return {
    tabs,
    activeTabId: currentInstanceId,
    handleTabSelect,
    handleTabClose,
    handleTabPinToggle,
    handleTabOpenExternal,
    handleTabsReorder,
  };
}
