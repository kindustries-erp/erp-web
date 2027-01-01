import { Suspense, useEffect, useRef } from "react";
import { lazyWithRetry as lazy } from "@/shared/utils/lazyWithRetry";
import { useAppStore } from "@/core/config/appStore";
import { openAppPath } from "@/core/config/appStore/openAppPath";
import { openSectionProcess } from "@/core/components/layout/adapters/useV2ShellNavigate";
import { parseV2BranchNavId } from "@/v2/shared/types/v2-nav.type";
import { useEnsureActiveTab } from "@/core/config/appStore/useEnsureActiveTab";
import { ShellFallbackView } from "@/core/config/appStore/ShellFallbackView";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { LegacyReadOnlyProvider } from "@/shared/hooks/legacyReadOnly";
import { V2ShellLayout } from "@/core/components/layout/V2ShellLayout";
import { SlidePanel } from "@/shared/components/SlidePanel";
import { SerialGenerationProgress } from "@/shared/components/SerialGenerationProgress";
import { useSerialGenerationProgress } from "@/modules/goods-receipts-core/hooks/useSerialGenerationProgress";
import { V2Toaster } from "@/v2/shared/components";
import { V2PageFallback } from "@/v2/shared/components/atoms/v2-loading";
import { useV2TablePreferencesReady } from "@/v2/shared/preferences/useV2TablePreferencesReady";
import { useV2UiSettingsStore } from "@/v2/shared/stores/useV2UiSettingsStore";
import { TopProgressBar } from "@/shared/components/TopProgressBar";
import { V2AppContextMenu, V2DrawerFloatingDock } from "@/v2/shared/components";
import { BranchScopedRoute } from "@/v2/app/router/guards/branch-scoped-route";
import { V2BranchScopedPageFrame } from "@/v2/app/branch-scope/V2BranchScopedPageFrame";
import { V2DrawerHostTabProvider } from "@/v2/shared/context/V2DrawerHostTabContext";
import { V2MiniViewRegistryProvider } from "@/v2/shared/context/V2MiniViewRegistryContext";
import { V2MiniViewHost } from "@/v2/app/mini-views/V2MiniViewHost";
import { V2GlobalDocumentHost } from "@/v2/app/mini-views/V2GlobalDocumentHost";
import { fullMiniViewRegistry } from "@/core/components/mini-views/v1MiniViewRegistry";
import { DocumentDependencyModal } from "@/core/components/DocumentDependencyModal";
import { ReloadPrompt } from "@/ReloadPrompt";
import {
  LOANS_TOOL_PATH,
  pathToPage,
  pageToPath,
} from "@/shared/utils/pageUrl";
import { useEnvStore } from "@/core/store/useEnvStore";
import { GlobalErpDocumentOpener } from "@/core/components/GlobalErpDocumentOpener";
import { V2LoginPage } from "@/v2/modules/auth/pages/login/V2LoginPage";
import { V2WorkspaceRevealOverlay } from "@/v2/modules/auth";
import { NotFound } from "@/pages/NotFound";
import { AdminOnlyRoute } from "@/v2/app/router/guards/admin-only-route";
import { isAdminEmail } from "@/v2/shared/utils/v2AdminEmail";
import { TooltipProvider } from "@/core/components/ui/Tooltip";
import { VinfastPartsTrackingPage } from "@/pages/VinfastPartsTrackingPage";
import { VinfastPartsStockPage } from "@/pages/VinfastPartsStockPage";
import { VinfastPartsOtoStockPage } from "@/pages/VinfastPartsOtoStockPage";
import { VinfastPartsMotoStockPage } from "@/pages/VinfastPartsMotoStockPage";

import { PageKey } from "@/shared/types";
import { AppProviders } from "@/v2/app/providers";
import { resolvePublicTool } from "@/v2/app/router/publicTools.config";
import { resolvePublicDeckKey } from "@/v2/app/router/publicDecks.config";
import { resolveStandalonePage } from "@/v2/app/router/standalonePages.config";
import { resolveLandingPage } from "@/v2/app/layouts/v2-app-layout/navigation/defaultPermittedPage";
import { V2NavigationActionProvider } from "@/v2/shared/context/V2NavigationActionContext";
import { redirectAppPath } from "@/core/config/appStore/redirectAppPath";

type PageLoader = () => Promise<unknown>;

const V2App = lazy(() => import("@/v2/app/App"));
const V2DeckViewerPage = lazy(() =>
  import("@/v2/modules/deck-viewer").then((m) => ({
    default: m.V2DeckViewerPage,
  })),
);
const V2PublicToolView = lazy(() =>
  import("@/v2/app/pages/v2-public-tool-view").then((m) => ({
    default: m.V2PublicToolView,
  })),
);
const LoansListPage = lazy(() =>
  import("@/v2/modules/loans-tool/pages/loans-list").then((m) => ({
    default: m.LoansListPage,
  })),
);
const SpreadsheetPersonalPage = lazy(() =>
  import("@/v2/modules/spreadsheet-personal").then((m) => ({
    default: m.SpreadsheetWorkspacePage,
  })),
);

const BusinessPartnersCustomersV2Page = lazy(() =>
  import("@/v2/modules/business-partners-customers").then((m) => ({
    default: m.BusinessPartnersCustomersPage,
  })),
);
const BusinessPartnersSuppliersV2Page = lazy(() =>
  import("@/v2/modules/business-partners-suppliers").then((m) => ({
    default: m.BusinessPartnersSuppliersPage,
  })),
);
const InvoicesV2Page = lazy(() =>
  import("@/v2/app/composition/InvoicesGaragePage").then((m) => ({
    default: m.InvoicesGaragePage,
  })),
);
const AuditLogsV2Page = lazy(() =>
  import("@/v2/modules/audit-logs").then((m) => ({
    default: m.AuditLogsGuarded,
  })),
);
const AdminDashboardV2Page = lazy(() =>
  import("@/v2/modules/admin-dashboard").then((m) => ({
    default: m.V2AdminDashboardPage,
  })),
);

/** Ghép trang phiếu dịch vụ với drawer quy trình: hai module không import nhau. */
const GarageCasesV2Page = lazy(() =>
  Promise.all([
    import("@/v2/modules/cases-garage"),
    import("@/v2/modules/garage-workflow"),
    import("@/v2/app/composition/GarageCasePrintCompanyHeader"),
    import("@/v2/app/composition/GarageCaseInvoicePicker"),
    import("@/v2/app/composition/GarageCaseSourceDocumentViewer"),
  ]).then(([cases, workflow, printHeader, invoicePicker, sourceViewer]) => ({
    default: function GarageCasesWithBranch() {
      // Tab Tiến độ xưởng lọc theo chi nhánh đang chọn ở shell; trang V2 không import store của shell.
      const branchId = useAppStore((s) => s.currentBranchId);
      return (
        <cases.GarageCasesPage
          WorkflowGuide={workflow.GarageWorkflowDrawer}
          PrintHeader={printHeader.GarageCasePrintCompanyHeader}
          InvoicePicker={invoicePicker.GarageCaseInvoicePicker}
          SourceDocumentViewer={sourceViewer.GarageCaseSourceDocumentViewer}
          branchId={branchId || undefined}
        />
      );
    },
  })),
);

const VatRateSettingsV2Page = lazy(() =>
  import("@/v2/modules/vat-rate-settings").then((m) => ({
    default: m.VatRateSettingsPage,
  })),
);
const VehicleCheckSettingsV2Page = lazy(() =>
  import("@/v2/modules/vehicle-receptions-garage").then((m) => ({
    default: m.VehicleCheckSettingsPage,
  })),
);

const GarageCustomersV2Page = lazy(() =>
  import("@/v2/modules/garage-customers").then((m) => ({
    default: m.GarageCustomersPage,
  })),
);
const CustomerCareGarageV2Page = lazy(() =>
  import("@/v2/modules/customer-care-garage").then((m) => ({
    default: m.CustomerCareGaragePage,
  })),
);

/** URL cũ `/garage-opex`: chuyển sang tab Chi phí vận hành của Thu chi & công nợ (hoặc trang riêng khi thiếu quyền thu chi). */
const GarageOpexRoute = lazy(() =>
  import("@/v2/app/composition/GarageOpexRoute").then((m) => ({
    default: m.GarageOpexRoute,
  })),
);
const redirectGarageOpex = (path: string) =>
  redirectAppPath("garage-opex", path);

/** Thu chi & công nợ: hai module không import nhau nên ghép ở tầng app. */
const GarageCashflowV2Page = lazy(() =>
  import("@/v2/app/composition/GarageCashflowDebtsPage").then((m) => ({
    default: m.GarageCashflowDebtsPage,
  })),
);

/** Sao kê ngân hàng và sổ quỹ (`/cashflow-management`), phân quyền theo bank_statements / cash_statements. */
const CashflowManagementRoute = lazy(() =>
  import("@/v2/app/composition/CashflowManagementRoute").then((m) => ({
    default: m.CashflowManagementRoute,
  })),
);
const redirectCashflow = (path: string) =>
  redirectAppPath("cashflow-management", path);

/** Tài khoản kiểm thử được xem thêm các trang V2 chỉ admin để chạy E2E (chỉ khi chạy dev). */
const GARAGE_V2_TEST_EMAILS = ["ai-test-admin@example.com"];

/** Tài khoản kiểm thử mở được trang Garage legacy bằng URL để chạy E2E (chỉ khi chạy dev). */
const GARAGE_LEGACY_TEST_EMAILS = [
  ...GARAGE_V2_TEST_EMAILS,
  "ai-test-tao@example.com",
];

const adminOnly = (page: React.ReactNode, devTestEmails?: string[]) => (
  <AdminOnlyRoute fallback={<NotFound />} devTestEmails={devTestEmails}>
    {page}
  </AdminOnlyRoute>
);

/**
 * Trang legacy chỉ xem (mọi quyền ghi bị ép tắt). Bốn trang Garage legacy có trên menu bọc thêm
 * `adminOnly`: chỉ tài khoản admin mở được.
 */
const legacyView = (page: React.ReactNode) => (
  <LegacyReadOnlyProvider>{page}</LegacyReadOnlyProvider>
);

const V2_REDIRECT_MAP: Record<string, string> = {
  "/v2/users-management": "/users-management",
  "/v2/admin/users": "/users-management",
  "/v2/employees-management": "/employees-management",
  "/v2/file-attachments-management": "/file-attachments",
  "/v2/file-attachments": "/file-attachments",
  "/v2/garage-stock-vouchers": "/garage-stock-vouchers",
  "/v2/garage-goods-receipts": "/garage-stock-vouchers",
  "/v2/garage-stock-balances": "/garage-stock-balances",
  "/v2/garage-items": "/garage-items",
  "/v2/garage-procurement": "/garage-procurement",
  "/v2/loans": "/loans-tool",
  "/v2/spreadsheet-personal": "/spreadsheet-personal",
  "/v2/personal-spreadsheets": "/spreadsheet-personal",
  "/v2/permission": "/permission",
  "/v2/erp-permissions-core": "/permission",
  // Hóa đơn V2 đổi URL theo tên module
  "/invoices-v2": "/invoices-finance",
  "/erp-invoices-v2": "/invoices-finance",
};

const V2_DIFF_ADMIN_REDIRECT_MAP: Record<string, string> = {
  "/v2/customers": "/customers-v2",
  "/v2/suppliers": "/suppliers-v2",
  "/v2/invoices": "/invoices-finance",
  "/v2/admin/audit-logs": "/audit-logs-v2",
  "/v2/admin/dashboard": "/admin-dashboard-v2",
};

const loadInventoryDashboard = () =>
  import("@/pages/InventoryDashboard").then((m) => ({
    default: m.InventoryDashboard,
  }));
const InventoryDashboard = lazy(loadInventoryDashboard);

const loadMuaHang = () =>
  import("@/pages/Purchasing").then((m) => ({ default: m.MuaHang }));
const MuaHang = lazy(loadMuaHang);

const loadInventoryStockPage = () =>
  import("@/pages/inventory/InventoryStockPage").then((m) => ({
    default: m.InventoryStockPage,
  }));
const InventoryStockPage = lazy(loadInventoryStockPage);

const InventoryTrackingPage = lazy(() =>
  import("@/pages/inventory/InventoryTrackingPage").then((m) => ({
    default: m.InventoryTrackingPage,
  })),
);
const InventoryTrackingPartsPage = lazy(() =>
  import("@/pages/inventory/InventoryTrackingPartsPage").then((m) => ({
    default: m.InventoryTrackingPartsPage,
  })),
);
const InventoryTrackingLotPage = lazy(() =>
  import("@/pages/inventory/InventoryTrackingLotPage").then((m) => ({
    default: m.InventoryTrackingLotPage,
  })),
);
const InventoryTrackingCustomPage = lazy(() =>
  import("@/pages/inventory/InventoryTrackingCustomPage").then((m) => ({
    default: m.InventoryTrackingCustomPage,
  })),
);

const loadInventoryVouchersPage = () =>
  import("@/pages/inventory/InventoryVouchersPage").then((m) => ({
    default: m.InventoryVouchersPage,
  }));
const InventoryVouchersPage = lazy(loadInventoryVouchersPage);
const MfgItems = lazy(() =>
  import("@/pages/MfgItems").then((m) => ({ default: m.MfgItems })),
);
const MfgVehicles = lazy(() =>
  import("@/pages/MfgVehicles").then((m) => ({ default: m.MfgVehicles })),
);
const ErpBomPage = lazy(() =>
  import("@/pages/ErpBomPage").then((m) => ({ default: m.ErpBomPage })),
);
const ErpProductionPage = lazy(() =>
  import("@/pages/ErpProductionPage").then((m) => ({
    default: m.ErpProductionPage,
  })),
);
const loadErpSalesOrdersPage = () =>
  import("@/pages/ErpSalesOrdersPage").then((m) => ({
    default: m.ErpSalesOrdersPage,
  }));
const ErpSalesOrdersPage = lazy(loadErpSalesOrdersPage);

const loadErpGoodsIssuesPage = () =>
  import("@/pages/ErpGoodsIssuesPage").then((m) => ({
    default: m.ErpGoodsIssuesPage,
  }));
const ErpGoodsIssuesPage = lazy(loadErpGoodsIssuesPage);
const InventoryUomPage = lazy(() =>
  import("@/pages/inventory/InventoryUomPage").then((m) => ({
    default: m.InventoryUomPage,
  })),
);
const InventoryItemTypesPage = lazy(() =>
  import("@/pages/inventory/InventoryItemTypesPage").then((m) => ({
    default: m.InventoryItemTypesPage,
  })),
);
const ErpCustomersPage = lazy(() =>
  import("@/pages/ErpBusinessPartnersPage").then((m) => ({
    default: m.ErpCustomersPage,
  })),
);
const ErpSuppliersPage = lazy(() =>
  import("@/pages/ErpBusinessPartnersPage").then((m) => ({
    default: m.ErpSuppliersPage,
  })),
);
const UsersManagementPage = lazy(() =>
  import("@/v2/modules/users-management").then((m) => ({
    default: m.UsersManagementGuarded,
  })),
);
const EmployeesManagementPage = lazy(() =>
  import("@/v2/modules/employees-management").then((m) => ({
    default: m.EmployeesManagementPage,
  })),
);
const ErpActivityLogsPage = lazy(() =>
  import("@/pages/ErpActivityLogsPage").then((m) => ({
    default: m.ErpActivityLogsPage,
  })),
);
const EmailInboxPage = lazy(() =>
  import("@/pages/EmailInboxPage").then((m) => ({
    default: m.EmailInboxPage,
  })),
);
const ErpPermissionsCorePage = lazy(() =>
  import("@/v2/modules/rbac-roles").then((m) => ({
    default: m.RolesPage,
  })),
);
const ErpInvoicesPage = lazy(() =>
  import("@/pages/ErpInvoicesPage").then((m) => ({
    default: m.ErpInvoicesPage,
  })),
);
const SysTagsPage = lazy(() =>
  import("@/pages/SysTagsPage").then((m) => ({ default: m.SysTagsPage })),
);
const FileAttachmentsPage = lazy(() =>
  Promise.all([
    import("@/v2/modules/file-attachments-management"),
    import("@/v2/app/composition/FileAttachmentOwnerViewer"),
  ]).then(([files, ownerViewer]) => ({
    default: () => (
      <files.FileAttachmentsPage
        OwnerDocumentViewer={ownerViewer.FileAttachmentOwnerViewer}
      />
    ),
  })),
);
const ApprovalsInboxPage = lazy(() =>
  import("@/v2/modules/approvals-inbox").then((m) => ({
    default: function ApprovalsInboxWithBranch() {
      // Trang V2 không import store của shell: chi nhánh và hàm điều hướng truyền từ đây.
      const branchId = useAppStore((s) => s.currentBranchId);
      return (
        <m.ApprovalsInboxPage
          branchId={branchId || undefined}
          onOpenPath={openAppPath}
        />
      );
    },
  })),
);
const BankStatementPage = lazy(() =>
  import("@/pages/BankStatementPage").then((m) => ({
    default: m.BankStatementPage,
  })),
);
const GeneralJournalPage = lazy(() =>
  import("@/pages/finance/GeneralJournalPage").then((m) => ({
    default: m.GeneralJournalPage,
  })),
);
const PostingRulesPage = lazy(() =>
  import("@/v2/modules/posting-rules-finance").then((m) => ({
    default: m.PostingRulesPage,
  })),
);
const FinancialStatementsPage = lazy(() =>
  import("@/v2/modules/financial-statements-finance").then((m) => ({
    default: m.FinancialStatementsPage,
  })),
);
const ProcurementOrdersErpPage = lazy(() =>
  import("@/v2/modules/procurement-orders-erp").then((m) => ({
    default: m.ProcurementOrdersErpPage,
  })),
);
const AttendancePage = lazy(() =>
  import("@/v2/modules/attendance-management").then((m) => ({
    default: m.AttendancePage,
  })),
);
const MyPayslipsPage = lazy(() =>
  import("@/v2/modules/payroll-finance").then((m) => ({
    default: m.MyPayslipsPage,
  })),
);
const SocialInsurancePage = lazy(() =>
  import("@/v2/modules/social-insurance-finance").then((m) => ({
    default: m.SocialInsurancePage,
  })),
);
const PayrollPage = lazy(() =>
  import("@/v2/modules/payroll-finance").then((m) => ({
    default: m.PayrollPage,
  })),
);
const FixedAssetsPage = lazy(() =>
  import("@/v2/modules/fixed-assets-finance").then((m) => ({
    default: m.FixedAssetsPage,
  })),
);
const InvoiceDebtsFinancePage = lazy(() =>
  import("@/v2/modules/invoice-debts/pages/InvoiceDebtsPage").then((m) => ({
    default: m.InvoiceDebtsPage,
  })),
);
const JournalEntriesPage = lazy(() =>
  import("@/v2/modules/journal-entries-finance").then((m) => ({
    default: m.JournalEntriesPage,
  })),
);
const ChartOfAccountsPage = lazy(() =>
  import("@/v2/modules/chart-of-accounts-management").then((m) => ({
    default: m.ChartOfAccountsPage,
  })),
);
const ThietLapNganHang = lazy(() =>
  import("@/pages/SettingsBankAccount").then((m) => ({
    default: m.ThietLapNganHang,
  })),
);
const ThietLapQuy = lazy(() =>
  import("@/pages/SettingsCashFund").then((m) => ({
    default: m.ThietLapQuy,
  })),
);
const SettingsBranch = lazy(() =>
  import("@/pages/SettingsBranch").then((m) => ({
    default: m.SettingsBranch,
  })),
);
const CustomFieldsPage = lazy(() =>
  import("@/pages/CustomFieldsPage").then((m) => ({
    default: m.CustomFieldsPage,
  })),
);
const SalesReportDashboardPage = lazy(() =>
  import("@/pages/SalesReportDashboardPage").then((m) => ({
    default: m.SalesReportDashboardPage,
  })),
);
const PurchasingReportDashboardPage = lazy(() =>
  import("@/pages/PurchasingReportDashboardPage").then((m) => ({
    default: m.PurchasingReportDashboardPage,
  })),
);
const GarageCasesPage = lazy(() =>
  import("@/pages/GarageCasesPage").then((m) => ({
    default: m.GarageCasesPage,
  })),
);
const GarageStockVouchersPage = lazy(() =>
  import("@/v2/modules/inventory-movements-garage").then((m) => ({
    default: m.GarageStockVouchersPage,
  })),
);
const GarageStockBalancesPage = lazy(() =>
  import("@/v2/modules/inventory-movements-garage").then((m) => ({
    default: m.GarageStockBalancesPage,
  })),
);
const GarageItemsPage = lazy(() =>
  import("@/v2/modules/items-garage").then((m) => ({
    default: m.GarageItemsPage,
  })),
);
const GarageProcurementRequestsPage = lazy(() =>
  import("@/v2/modules/garage-procurement-requests/GarageProcurementRequestsPage").then(
    (m) => ({
      default: m.GarageProcurementRequestsPage,
    }),
  ),
);
const GarageOpex = lazy(() =>
  import("@/modules/garage/pages/GarageOpex").then((m) => ({
    default: m.GarageOpex,
  })),
);
const GarageCashflowPage = lazy(() =>
  import("@/modules/garage/pages/GarageCashflowPage").then((m) => ({
    default: m.GarageCashflowPage,
  })),
);

const GaragePartners = lazy(() =>
  import("@/modules/garage/pages/GaragePartners").then((m) => ({
    default: m.GaragePartners,
  })),
);
const loadHome = () =>
  import("@/v2/app/composition/Home").then((m) => ({
    default: m.Home,
  }));
const Home = lazy(loadHome);
const openPageFromHome = (pageId: string) =>
  useAppStore.getState().navigate(pageId as PageKey);
const openPageAtTab = (
  pageId: string,
  tab?: string,
  query?: Record<string, string>,
): void => {
  // Mục menu theo chi nhánh (`branch:<mã>:<trang>`): mở trang gốc kèm chi nhánh của nhóm.
  const scoped = parseV2BranchNavId(pageId);
  if (scoped)
    return openPageAtTab(scoped.page, tab, { branch: scoped.branch, ...query });
  if (!tab && !query) return openPageFromHome(pageId);
  const [path, search = ""] = pageToPath(pageId as PageKey, tab).split("?");
  const params = new URLSearchParams(search);
  Object.entries(query ?? {}).forEach(([key, value]) => params.set(key, value));
  const tail = params.toString();
  return openAppPath(tail ? `${path}?${tail}` : path);
};
const loadSectionProcess = () =>
  import("@/v2/app/composition/SectionProcess").then((m) => ({
    default: m.SectionProcess,
  }));
const SectionProcess = lazy(loadSectionProcess);
const FinishedGoodsPage = lazy(() =>
  import("@/pages/manufacturing/FinishedGoodsPage").then((m) => ({
    default: m.FinishedGoodsPage,
  })),
);
const AfterSalesPage = lazy(() =>
  import("@/modules/after-sales/components/AfterSalesPage").then((m) => ({
    default: m.AfterSalesPage,
  })),
);
const OpexPage = lazy(() =>
  import("@/pages/OpexPage").then((m) => ({
    default: m.OpexPage,
  })),
);
const InvoiceDebtsPage = lazy(() =>
  import("@/pages/InvoiceDebtsPage").then((m) => ({
    default: m.InvoiceDebtsPage,
  })),
);

const PAGE_COMPONENTS: Partial<Record<PageKey, React.ElementType>> = {
  home: () => (
    <Home onNavigate={openPageAtTab} onOpenProcess={openSectionProcess} />
  ),
  workflow: () => (
    <SectionProcess
      onNavigate={openPageAtTab}
      onGoHome={() => openPageFromHome("home")}
      onOpenProcess={openSectionProcess}
      onOpenCompany={() => openAppPath(pageToPath("workflow"))}
    />
  ),
  opex: OpexPage,
  loans: LoansListPage,
  "spreadsheet-personal": SpreadsheetPersonalPage,
  "inventory-dashboard": InventoryDashboard,
  "cashflow-legacy": () =>
    adminOnly(<BankStatementPage initialTab="dashboard" />),
  purchasing: MuaHang,
  "erp-inventory-stock": InventoryStockPage,
  "erp-inventory-tracking": InventoryTrackingPage,
  "erp-inventory-tracking-parts": InventoryTrackingPartsPage,
  "erp-inventory-tracking-lot": InventoryTrackingLotPage,
  "erp-inventory-tracking-custom": InventoryTrackingCustomPage,
  "erp-inventory-vouchers": InventoryVouchersPage,
  "mfg-items": MfgItems,
  "mfg-vehicles": MfgVehicles,
  "erp-bom": ErpBomPage,
  "erp-production": ErpProductionPage,
  "erp-finished-goods": FinishedGoodsPage,
  "erp-sales-orders": ErpSalesOrdersPage,
  "sales-report-dashboard": SalesReportDashboardPage,
  "erp-goods-issues": ErpGoodsIssuesPage,
  "erp-inventory-uom": InventoryUomPage,
  "erp-inventory-item-types": InventoryItemTypesPage,
  "erp-suppliers": ErpSuppliersPage,
  "erp-customers": ErpCustomersPage,
  "employees-management": EmployeesManagementPage,
  "attendance-management": AttendancePage,
  "payroll-finance": PayrollPage,
  "social-insurance-finance": SocialInsurancePage,
  "my-payslips": MyPayslipsPage,
  "users-management": UsersManagementPage,
  "erp-activity-logs": ErpActivityLogsPage,
  "email-inbox": EmailInboxPage,
  permission: ErpPermissionsCorePage,
  "erp-permissions-core": ErpPermissionsCorePage,
  "erp-invoices": ErpInvoicesPage,
  "erp-invoices-in": () => <ErpInvoicesPage initialTab="in" />,
  "erp-invoices-out": () => <ErpInvoicesPage initialTab="out" />,
  "erp-invoices-draft": () => <ErpInvoicesPage initialTab="draft" />,
  "invoice-dashboard": () => <ErpInvoicesPage initialTab="overview" />,
  "sys-tags": SysTagsPage,
  "file-attachments": FileAttachmentsPage,
  approvals: ApprovalsInboxPage,
  "bank-statement": () => <BankStatementPage initialTab="bank" />,
  "cash-statement": () => <BankStatementPage initialTab="cash" />,
  "journal-entry": GeneralJournalPage,
  "settings-accounts": ChartOfAccountsPage,
  "posting-rules-finance": PostingRulesPage,
  "journal-entries-finance": JournalEntriesPage,
  "financial-statements-finance": FinancialStatementsPage,
  "procurement-orders-erp": ProcurementOrdersErpPage,
  "fixed-assets-finance": FixedAssetsPage,
  "invoice-debts-finance": InvoiceDebtsFinancePage,
  "settings-bank": ThietLapNganHang,
  "settings-cash-fund": ThietLapQuy,
  "settings-branch": SettingsBranch,
  "custom-fields": CustomFieldsPage,
  "invoice-debts": InvoiceDebtsPage,
  "garage-dashboard": () =>
    legacyView(<GarageCasesPage initialTab="overview" />),
  "garage-cases-legacy": () =>
    adminOnly(legacyView(<GarageCasesPage />), GARAGE_LEGACY_TEST_EMAILS),
  "garage-stock-vouchers": GarageStockVouchersPage,
  "garage-stock-balances": GarageStockBalancesPage,
  "garage-items": GarageItemsPage,
  "garage-procurement": GarageProcurementRequestsPage,
  "garage-opex-legacy": () =>
    adminOnly(legacyView(<GarageOpex />), GARAGE_LEGACY_TEST_EMAILS),
  "garage-cashflow-legacy": () =>
    adminOnly(legacyView(<GarageCashflowPage />), GARAGE_LEGACY_TEST_EMAILS),
  "garage-customers": () => legacyView(<GaragePartners />),
  "garage-partners": () => legacyView(<GaragePartners />),
  "garage-debts-legacy": () =>
    adminOnly(legacyView(<GaragePartners />), GARAGE_LEGACY_TEST_EMAILS),
  "after-sales": AfterSalesPage,
  "vinfast-parts": VinfastPartsTrackingPage,
  "vinfast-parts-dashboard": () => (
    <VinfastPartsStockPage initialTab="dashboard" />
  ),
  "vinfast-parts-oto": () => <VinfastPartsTrackingPage vehicleType="CAR" />,
  "vinfast-parts-xemay": () => (
    <VinfastPartsTrackingPage vehicleType="MOTORBIKE" />
  ),
  "vinfast-parts-stock": VinfastPartsStockPage,
  "vinfast-parts-oto-stock": VinfastPartsOtoStockPage,
  "vinfast-parts-xemay-stock": VinfastPartsMotoStockPage,
  "purchasing-report-dashboard": PurchasingReportDashboardPage,
  "customers-v2": () => adminOnly(<BusinessPartnersCustomersV2Page />),
  "suppliers-v2": () => adminOnly(<BusinessPartnersSuppliersV2Page />),
  // Bản toàn công ty còn giới hạn cho admin; mở từ nhóm đơn vị (khóa chi nhánh) thì theo quyền `invoices`.
  "invoices-finance": () => (
    <BranchScopedRoute
      fallback={adminOnly(<InvoicesV2Page />, GARAGE_V2_TEST_EMAILS)}
    >
      <InvoicesV2Page />
    </BranchScopedRoute>
  ),
  "audit-logs-v2": () => adminOnly(<AuditLogsV2Page />),
  "admin-dashboard-v2": () => adminOnly(<AdminDashboardV2Page />),
  "cashflow-management": () => (
    <CashflowManagementRoute redirect={redirectCashflow} />
  ),
  // Mở theo quyền resource garage; trang tự chặn bằng V2PermissionGate
  "cases-garage": () => <GarageCasesV2Page />,
  "garage-opex": () => <GarageOpexRoute redirect={redirectGarageOpex} />,
  "cashflow-garage": () => <GarageCashflowV2Page />,
  "vat-rate-settings": VatRateSettingsV2Page,
  "vehicle-check-settings": () =>
    adminOnly(<VehicleCheckSettingsV2Page />, GARAGE_V2_TEST_EMAILS),
  // Mở theo quyền garage_customers:read; trang tự chặn bằng V2PermissionGate
  "garage-customer-profiles": GarageCustomersV2Page,
  "garage-customer-care": () =>
    adminOnly(<CustomerCareGarageV2Page />, GARAGE_V2_TEST_EMAILS),
};

const PAGE_PRELOADERS: Partial<Record<PageKey, PageLoader>> = {
  home: loadHome,
  workflow: loadSectionProcess,
  "inventory-dashboard": loadInventoryDashboard,
  purchasing: loadMuaHang,
  "erp-inventory-stock": loadInventoryStockPage,
  "erp-inventory-tracking": () =>
    import("@/pages/inventory/InventoryTrackingPage"),
  "erp-inventory-tracking-parts": () =>
    import("@/pages/inventory/InventoryTrackingPartsPage"),
  "erp-finished-goods": () => import("@/pages/manufacturing/FinishedGoodsPage"),
  "garage-cashflow-legacy": () =>
    import("@/modules/garage/pages/GarageCashflowPage"),
  "garage-partners": () => import("@/modules/garage/pages/GarageDebts"),
  "garage-debts-legacy": () => import("@/modules/garage/pages/GarageDebts"),
  "invoice-debts": () => import("@/pages/InvoiceDebtsPage"),
  "erp-inventory-vouchers": loadInventoryVouchersPage,
  "erp-sales-orders": loadErpSalesOrdersPage,
  "erp-goods-issues": loadErpGoodsIssuesPage,
};

const HIGH_PRIORITY_PAGES: PageKey[] = [
  "home",
  "purchasing",
  "erp-inventory-vouchers",
  "erp-sales-orders",
  "erp-goods-issues",
  "inventory-dashboard",
];

function preloadPage(page: PageKey) {
  const loader = PAGE_PRELOADERS[page];
  if (!loader) return Promise.resolve();
  return loader()
    .then(() => undefined)
    .catch(() => undefined);
}

function scheduleOnIdle(task: () => void) {
  if (typeof window !== "undefined" && "requestIdleCallback" in window) {
    const id = window.requestIdleCallback(task, { timeout: 1500 });
    return () => window.cancelIdleCallback(id);
  }
  const timer = globalThis.setTimeout(task, 250);
  return () => globalThis.clearTimeout(timer);
}

function AppPageFallback() {
  const loadingVariant = useV2UiSettingsStore((s) => s.loadingVariant);
  return <V2PageFallback variant={loadingVariant} />;
}

const PAGE_FALLBACK = <AppPageFallback />;

export default function App() {
  const {
    currentPage,
    currentInstanceId,
    isLoggedIn,
    syncFromUrl,
    openTabs,
    navigate,
  } = useAppStore();
  const {
    bootstrapAction,
    effectivePermissions,
    employee,
    profile,
    switchingSession,
    loginRevealPending,
    clearLoginRevealPending,
  } = useAuthStore();
  const contentRef = useRef<HTMLDivElement | null>(null);
  const openTabsKey = openTabs.map((t) => t.instanceId).join("|");
  const publicDeckKey = resolvePublicDeckKey();

  const tablePreferencesReady = useV2TablePreferencesReady(profile?.id);

  useSerialGenerationProgress();

  useEffect(() => {
    if (publicDeckKey || resolvePublicTool(location.pathname, isLoggedIn))
      return;
    useEnvStore.getState().fetchAppConfig();
    bootstrapAction();
  }, [publicDeckKey, isLoggedIn]);

  useEffect(() => {
    const sync = () => {
      const loggedIn =
        typeof useAppStore.getState === "function"
          ? useAppStore.getState().isLoggedIn
          : isLoggedIn;
      const matchedPublicTool = resolvePublicTool(location.pathname, loggedIn);
      if (matchedPublicTool) {
        if (location.pathname !== matchedPublicTool.path) {
          window.history.replaceState(
            null,
            "",
            matchedPublicTool.path + location.search,
          );
        }
        return;
      }
      const normalizedPath = location.pathname.replace(/\/+$/, "");
      const sameComponentRedirect = V2_REDIRECT_MAP[normalizedPath];
      if (sameComponentRedirect) {
        window.history.replaceState(
          null,
          "",
          sameComponentRedirect + location.search,
        );
        const parsed = pathToPage(sameComponentRedirect, location.search);
        if (parsed) {
          syncFromUrl(parsed.page, parsed.tab, parsed.instanceIndex);
        }
        return;
      }
      const diffComponentRedirect = V2_DIFF_ADMIN_REDIRECT_MAP[normalizedPath];
      if (diffComponentRedirect) {
        const isAdmin =
          isAdminEmail(useAuthStore.getState().employee?.email) ||
          isAdminEmail(useAuthStore.getState().profile?.email);
        const authState =
          typeof useAuthStore.getState === "function"
            ? useAuthStore.getState()
            : undefined;
        const fallbackPage = authState
          ? resolveLandingPage(
              authState.effectivePermissions ?? [],
              authState.employee?.email ?? authState.profile?.email,
            )
          : "cases-garage";
        const target = isAdmin
          ? diffComponentRedirect
          : normalizedPath === "/v2/customers"
            ? "/erp-customers"
            : normalizedPath === "/v2/suppliers"
              ? "/erp-suppliers"
              : normalizedPath === "/v2/invoices"
                ? "/erp-invoices"
                : normalizedPath === "/v2/admin/audit-logs"
                  ? "/erp-activity-logs"
                  : pageToPath(
                      fallbackPage === "dashboard"
                        ? "cases-garage"
                        : fallbackPage,
                    );
        window.history.replaceState(null, "", target + location.search);
        const parsed = pathToPage(target, location.search);
        if (parsed) {
          syncFromUrl(parsed.page, parsed.tab, parsed.instanceIndex);
        }
        return;
      }

      if (
        location.pathname.startsWith("/v2") ||
        resolvePublicDeckKey() ||
        resolveStandalonePage(location.pathname) ||
        (!loggedIn && location.pathname === "/login")
      ) {
        return;
      }
      const parsed = pathToPage(location.pathname, location.search);
      if (
        parsed &&
        parsed.page !== "dashboard" &&
        location.pathname !== "/" &&
        location.pathname !== ""
      ) {
        if (
          parsed.page === "loans" &&
          location.pathname.replace(/\/+$/, "") !== LOANS_TOOL_PATH
        ) {
          window.history.replaceState(
            null,
            "",
            pageToPath("loans", parsed.tab) +
              (location.search && !parsed.tab ? location.search : ""),
          );
        } else if (
          parsed.page === "erp-invoices" &&
          !location.search.includes("tab=")
        ) {
          const canonicalPath = pageToPath(
            "erp-invoices",
            parsed.tab || "dashboard",
            parsed.instanceIndex === 2 ? { _i: "2" } : undefined,
          );
          window.history.replaceState(null, "", canonicalPath);
        }
        syncFromUrl(parsed.page, parsed.tab, parsed.instanceIndex);
      } else {
        const appState =
          typeof useAppStore.getState === "function"
            ? useAppStore.getState()
            : undefined;
        const preservedTabs = (appState?.openTabs ?? []).filter(
          (t) => t.pageKey !== "dashboard",
        );
        const isRootPath =
          location.pathname === "/" || location.pathname === "";
        if (isRootPath && preservedTabs.length > 0) {
          const activeTab =
            preservedTabs.find(
              (t) => t.instanceId === appState?.currentInstanceId,
            ) ?? preservedTabs[0];
          const targetPath =
            activeTab.url ||
            pageToPath(
              activeTab.pageKey,
              undefined,
              activeTab.instanceIndex === 2 ? { _i: "2" } : undefined,
            );
          history.replaceState(null, "", targetPath);
          syncFromUrl(activeTab.pageKey, undefined, activeTab.instanceIndex);
          return;
        }
        const authState =
          typeof useAuthStore.getState === "function"
            ? useAuthStore.getState()
            : undefined;
        const firstPage = authState
          ? resolveLandingPage(
              authState.effectivePermissions ?? [],
              authState.employee?.email ?? authState.profile?.email,
            )
          : "dashboard";
        if (firstPage === "dashboard") return;
        const targetPath = pageToPath(firstPage);
        history.replaceState(null, "", targetPath);
        const resolved = pathToPage(targetPath, "");
        syncFromUrl(
          resolved?.page ?? firstPage,
          resolved?.tab,
          resolved?.instanceIndex ?? 1,
        );
      }
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  useEffect(() => {
    if (!isLoggedIn || !Array.isArray(effectivePermissions)) return;
    if (typeof window === "undefined") return;
    const path = window.location.pathname;
    if (path !== "/dashboard") {
      return;
    }
    const appState =
      typeof useAppStore.getState === "function"
        ? useAppStore.getState()
        : undefined;
    const validTabs = (appState?.openTabs ?? []).filter(
      (t) => t.pageKey !== "dashboard",
    );
    if (path !== "/dashboard" && validTabs.length > 0) {
      const activeTab =
        validTabs.find((t) => t.instanceId === appState?.currentInstanceId) ??
        validTabs[0];
      const targetPath =
        activeTab.url ||
        pageToPath(
          activeTab.pageKey,
          undefined,
          activeTab.instanceIndex === 2 ? { _i: "2" } : undefined,
        );
      window.history.replaceState(null, "", targetPath);
      syncFromUrl(activeTab.pageKey, undefined, activeTab.instanceIndex);
      return;
    }
    const firstPage = resolveLandingPage(
      effectivePermissions,
      employee?.email ?? profile?.email,
    );
    if (
      firstPage !== "dashboard" &&
      typeof useAppStore.getState === "function"
    ) {
      if (validTabs.length > 0) {
        useAppStore.getState().navigate(firstPage);
      } else {
        useAppStore.getState().resetTabsToDefault(firstPage, true);
      }
    }
  }, [isLoggedIn, effectivePermissions, employee?.email, profile?.email]);

  // Đặt sau hai effect đồng bộ URL ở trên: chỉ dựng tab khi vẫn chưa có tab nào.
  useEnsureActiveTab();

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    el.scrollLeft = 0;
    el.scrollTop = 0;
  }, [currentInstanceId]);

  useEffect(() => {
    if (!isLoggedIn) return;
    const activePage = currentPage as PageKey;
    void preloadPage(activePage);

    return scheduleOnIdle(() => {
      const queue = HIGH_PRIORITY_PAGES.filter((p) => p !== activePage);
      void Promise.all(queue.map((p) => preloadPage(p)));
    });
  }, [isLoggedIn, currentPage]);

  useEffect(() => {
    if (!isLoggedIn || openTabs.length === 0) return;
    const tabsToWarm = [
      ...new Set(openTabs.map((t) => t.pageKey)),
    ] as PageKey[];

    return scheduleOnIdle(() => {
      void Promise.all(tabsToWarm.map((page) => preloadPage(page)));
    });
  }, [isLoggedIn, openTabsKey]);

  function keepContentXLocked() {
    const el = contentRef.current;
    if (el && el.scrollLeft !== 0) el.scrollLeft = 0;
  }

  if (publicDeckKey) {
    return (
      <Suspense fallback={PAGE_FALLBACK}>
        <V2DeckViewerPage deckKey={publicDeckKey} />
      </Suspense>
    );
  }

  const publicTool = resolvePublicTool(location.pathname, isLoggedIn);
  if (publicTool) {
    return (
      <Suspense fallback={PAGE_FALLBACK}>
        <AppProviders allowAnonymous>
          <V2PublicToolView tool={publicTool} isLoggedIn={isLoggedIn} />
        </AppProviders>
      </Suspense>
    );
  }

  // Đang đổi người dùng: chờ quyền và tab mới khớp nhau rồi mới vẽ trang.
  if (isLoggedIn && switchingSession) return PAGE_FALLBACK;
  // Bảng chỉ đọc cấu hình lúc dựng: chờ cấu hình từ máy chủ (tối đa 3 giây).
  if (isLoggedIn && !tablePreferencesReady) return PAGE_FALLBACK;

  const currentPathNorm =
    typeof window !== "undefined" ? location.pathname.replace(/\/+$/, "") : "";
  if (
    typeof window !== "undefined" &&
    location.pathname.startsWith("/v2") &&
    !V2_REDIRECT_MAP[currentPathNorm] &&
    !V2_DIFF_ADMIN_REDIRECT_MAP[currentPathNorm]
  ) {
    return (
      <Suspense fallback={PAGE_FALLBACK}>
        <V2App />
      </Suspense>
    );
  }

  if (!isLoggedIn) {
    // URL và tab đích sau đăng nhập do `loginAction` đặt (applyLoginLanding).
    return <V2LoginPage />;
  }

  const StandalonePage = resolveStandalonePage(location.pathname);
  if (StandalonePage) {
    return (
      <TooltipProvider>
        <Suspense fallback={PAGE_FALLBACK}>
          <StandalonePage />
        </Suspense>
        <TopProgressBar />
        <V2Toaster />
      </TooltipProvider>
    );
  }

  return (
    <V2NavigationActionProvider
      onGoHome={() => {
        const defaultPage = resolveLandingPage(
          effectivePermissions ?? [],
          employee?.email ?? profile?.email,
        );
        navigate?.(defaultPage);
      }}
    >
      <TooltipProvider>
        <V2MiniViewRegistryProvider registry={fullMiniViewRegistry}>
          <div
            className="contents"
            data-workspace-reveal={loginRevealPending ? "true" : undefined}
          >
            <V2ShellLayout>
              <div
                ref={contentRef}
                onScroll={keepContentXLocked}
                className="app-content !pt-0 flex-1 h-full overflow-x-hidden overflow-y-auto"
              >
                <>
                  {(() => {
                    if (currentPage === "home") {
                      const HomeComponent = PAGE_COMPONENTS.home;
                      return HomeComponent ? (
                        <div key="home" className="block h-full">
                          <V2DrawerHostTabProvider
                            instanceId="home"
                            pageKey="home"
                            isActive
                          >
                            <Suspense fallback={PAGE_FALLBACK}>
                              <HomeComponent instanceIndex={1} />
                            </Suspense>
                          </V2DrawerHostTabProvider>
                        </div>
                      ) : null;
                    }
                    const activeTab = openTabs.find(
                      (tab) => tab.instanceId === currentInstanceId,
                    );
                    if (!activeTab) {
                      return (
                        <ShellFallbackView
                          profileLoaded={!!employee}
                          loader={PAGE_FALLBACK}
                        />
                      );
                    }
                    const Component = PAGE_COMPONENTS[activeTab.pageKey];
                    if (!Component) {
                      return <NotFound key={activeTab.instanceId} />;
                    }
                    return (
                      <div key={activeTab.instanceId} className="block h-full">
                        <V2DrawerHostTabProvider
                          instanceId={activeTab.instanceId}
                          pageKey={activeTab.pageKey}
                          isActive
                        >
                          <V2BranchScopedPageFrame
                            pageKey={activeTab.pageKey}
                            devTestEmails={GARAGE_V2_TEST_EMAILS}
                          >
                            <Suspense fallback={PAGE_FALLBACK}>
                              <Component
                                instanceIndex={
                                  activeTab.instanceId
                                    ? activeTab.instanceIndex
                                    : 0
                                }
                              />
                            </Suspense>
                          </V2BranchScopedPageFrame>
                        </V2DrawerHostTabProvider>
                      </div>
                    );
                  })()}
                  <SerialGenerationProgress />
                </>
              </div>
            </V2ShellLayout>
          </div>
          <SlidePanel />
          <TopProgressBar />
          <V2Toaster />
          <ReloadPrompt />
          <V2AppContextMenu />
          <DocumentDependencyModal />
          <GlobalErpDocumentOpener />
          <V2GlobalDocumentHost />
          <V2MiniViewHost />
          <V2DrawerFloatingDock />
          {loginRevealPending && (
            <V2WorkspaceRevealOverlay onComplete={clearLoginRevealPending} />
          )}
        </V2MiniViewRegistryProvider>
      </TooltipProvider>
    </V2NavigationActionProvider>
  );
}
