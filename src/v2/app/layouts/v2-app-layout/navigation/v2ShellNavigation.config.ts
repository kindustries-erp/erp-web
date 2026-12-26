import {
  Home,
  Workflow,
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
  Scale,
  ClipboardList,
  Sliders,
  Calculator,
  FileSpreadsheet,
  Landmark,
  Banknote,
  Contact,
  MessageSquareText,
  ClipboardCheck,
  ShoppingCart,
  Armchair,
} from "lucide-react";
import type { V2SidebarItem } from "@/v2/shared/components/organisms/v2-sidebar";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { buildV2BranchNavId } from "@/v2/shared/types/v2-nav.type";
import type { V2PermissionRequirement } from "@/v2/shared/utils/v2PermissionCheck";
import { APPROVAL_INBOX_PERMISSIONS } from "@/v2/modules/approvals-inbox/data/approvalPermissions";

export interface V2ShellNavItemDef {
  id: string;
  labelKey: string;
  fallback: string;
  icon: V2SidebarItem["icon"];
  href: string;
  permission?: V2PermissionRequirement;
  /**
   * Ẩn mục khi người dùng có quyền này: trang đã là tab của một trang khác mà họ mở được.
   * Người không có quyền đó vẫn thấy mục menu riêng.
   */
  hiddenWhen?: V2PermissionRequirement;
  adminOnly?: boolean;
  /** Mục cá nhân hóa: mở cho mọi user đăng nhập, ẩn khi đang đăng nhập hộ */
  personalOnly?: boolean;
  /** Trang chủ: không cần quyền riêng, chỉ hiện khi người dùng có ít nhất một trang được phép */
  landing?: boolean;
  /**
   * Ẩn mục khi quyền của người dùng trên tài nguyên này bị giới hạn chi nhánh: họ dùng mục cùng
   * trang trong nhóm đơn vị của mình (ví dụ nhóm Đào Trí), không vào bản toàn công ty.
   */
  hiddenWhenBranchRestricted?: V2ErpResource;
  /** Đánh dấu mục phiên bản V2 để chèn divider ngăn cách với V1 trong menu */
  isV2?: boolean;
  /** Hộp việc cần xử lý: có trên menu nhưng không làm trang mặc định khi tìm trang đầu tiên được phép */
  inbox?: boolean;
  children?: V2ShellNavItemDef[];
}

export interface V2ShellSectionDef {
  id: string;
  labelKey?: string;
  fallback?: string;
  personalOnly?: boolean;
  /** Phân hệ có trang quy trình: bấm tên nhóm mở `/workflow?group=<giá trị này>`. */
  processGroup?: string;
  items: V2ShellNavItemDef[];
}

const CUSTOM_FIELDS_PERMS: V2PermissionRequirement = [
  { collection: V2ErpResource.ADMIN_USERS, action: V2ErpAction.READ },
  { collection: V2ErpResource.INVOICES, action: V2ErpAction.READ },
  { collection: V2ErpResource.BANK_STATEMENTS, action: V2ErpAction.READ },
  { collection: V2ErpResource.BOM, action: V2ErpAction.READ },
  { collection: V2ErpResource.INVENTORY_ITEMS, action: V2ErpAction.READ },
  { collection: V2ErpResource.INVENTORY_VOUCHERS, action: V2ErpAction.READ },
];

/** Mã kèm mã số chi nhánh Đào Trí (`code` + `branch_no`), cùng cách sơ đồ công ty gọi đơn vị. */
export const DAO_TRI_BRANCH = "ĐT02";

const read = (collection: V2ErpResource) => ({
  collection,
  action: V2ErpAction.READ,
});

/** Mã kèm mã số chi nhánh Phổ Quang, chi nhánh của nhóm Garage. */
export const GARAGE_BRANCH = "PQ01";

const branchItem =
  (branch: string) =>
  (
    page: string,
    labelKey: string,
    fallback: string,
    icon: V2SidebarItem["icon"],
    permission: V2PermissionRequirement,
  ): V2ShellNavItemDef => ({
    id: buildV2BranchNavId(branch, page),
    labelKey,
    fallback,
    icon,
    href: `/${page}?branch=${branch}`,
    isV2: true,
    permission,
  });

/**
 * Trang dùng chung bảng với kế toán tổng, mở kèm chi nhánh của nhóm: nhập ở đây thì kế toán tổng
 * thấy, kế toán tổng nhập có gán chi nhánh đó thì ở đây cũng thấy.
 * Công nợ mở bản V2 (`invoice-debts-finance`); trang V1 `/invoice-debts` của kế toán tổng không gửi chi nhánh.
 */
const branchItems = (branch: string): V2ShellNavItemDef[] => {
  const item = branchItem(branch);
  return [
    item(
      "employees-management",
      "v2.nav.items.erpEmployees",
      "Nhân sự",
      UserSquare2,
      read(V2ErpResource.EMPLOYEES),
    ),
    item(
      "invoices-finance",
      "v2.nav.items.branchInvoices",
      "Hóa đơn",
      ReceiptText,
      read(V2ErpResource.INVOICES),
    ),
    item(
      "invoice-debts-finance",
      "v2.nav.items.branchDebts",
      "Công nợ",
      Scale,
      [read(V2ErpResource.INVOICE_DEBTS), read(V2ErpResource.INVOICES)],
    ),
    item(
      "cashflow-management",
      "v2.nav.items.cashflowManagement",
      "Sao kê & sổ quỹ",
      Wallet,
      [
        read(V2ErpResource.BANK_STATEMENTS),
        read(V2ErpResource.CASH_STATEMENTS),
      ],
    ),
    item(
      "journal-entries-finance",
      "v2.nav.items.branchJournal",
      "Nhật ký chung",
      FileText,
      read(V2ErpResource.JOURNAL_ENTRIES),
    ),
    item(
      "financial-statements-finance",
      "v2.nav.items.branchFinancialStatements",
      "Báo cáo tài chính",
      FileText,
      read(V2ErpResource.JOURNAL_ENTRIES),
    ),
    item(
      "procurement-orders-erp",
      "v2.nav.items.procurementOrdersErp",
      "Đơn mua chung",
      ShoppingCart,
      read(V2ErpResource.PROCUREMENT_ORDERS),
    ),
    item(
      "fixed-assets-finance",
      "v2.nav.items.fixedAssets",
      "Tài sản & công cụ dụng cụ",
      Armchair,
      read(V2ErpResource.FIXED_ASSETS),
    ),
  ];
};

const DAO_TRI_BRANCH_ITEMS = branchItems(DAO_TRI_BRANCH);
const GARAGE_BRANCH_ITEMS = branchItems(GARAGE_BRANCH);

export const V2_SHELL_SECTIONS: V2ShellSectionDef[] = [
  {
    id: "sec-dashboard",
    items: [
      {
        id: "home",
        labelKey: "v2.nav.items.home",
        fallback: "Trang chủ",
        icon: Home,
        href: "/",
        landing: true,
      },
      // Sơ đồ quy trình toàn công ty: lối vào thẳng, không qua nhóm Kế toán.
      {
        id: "workflow",
        labelKey: "v2.nav.items.workflow",
        fallback: "Quy trình",
        icon: Workflow,
        href: "/workflow",
        landing: true,
      },
      {
        id: "approvals",
        labelKey: "v2.nav.items.approvals",
        fallback: "Chờ duyệt",
        icon: ClipboardCheck,
        href: "/approvals",
        inbox: true,
        permission: APPROVAL_INBOX_PERMISSIONS,
      },
      // Tạm thời tắt page Tổng quan (/dashboard), giữ Tổng quan Quản trị (v2)
      {
        id: "admin-dashboard-v2",
        labelKey: "v2.nav.items.adminDashboardV2",
        fallback: "Tổng quan Quản trị (v2)",
        icon: LayoutDashboard,
        href: "/admin-dashboard-v2",
        adminOnly: true,
        permission: {
          collection: V2ErpResource.DASHBOARD,
          action: V2ErpAction.READ,
        },
      },
    ],
  },
  {
    id: "sec-sales",
    labelKey: "v2.nav.sections.sales",
    fallback: "BÁN HÀNG",
    items: [
      {
        id: "sales-report-dashboard",
        labelKey: "v2.nav.items.salesReportDashboard",
        fallback: "Báo cáo bán hàng",
        icon: LayoutDashboard,
        href: "/sales-report-dashboard",
        permission: {
          collection: V2ErpResource.SALES_REPORTS,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "erp-sales-orders",
        labelKey: "v2.nav.items.erpSalesOrders",
        fallback: "Đơn bán hàng",
        icon: Boxes,
        href: "/erp-sales-orders",
        permission: {
          collection: V2ErpResource.SALES_ORDERS,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "erp-customers",
        labelKey: "v2.nav.items.customers",
        fallback: "Khách hàng",
        icon: Users,
        href: "/erp-customers",
        permission: {
          collection: V2ErpResource.BUSINESS_PARTNERS,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "customers-v2",
        labelKey: "v2.nav.items.customersV2",
        fallback: "Khách hàng (v2)",
        icon: Users,
        href: "/customers-v2",
        adminOnly: true,
        permission: {
          collection: V2ErpResource.BUSINESS_PARTNERS,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "after-sales",
        labelKey: "v2.nav.items.afterSales",
        fallback: "Sau bán hàng",
        icon: Shield,
        href: "/after-sales",
        permission: {
          collection: V2ErpResource.SALES_ORDERS,
          action: V2ErpAction.READ,
        },
      },
    ],
  },
  {
    id: "sec-purchasing",
    labelKey: "v2.nav.sections.purchasing",
    fallback: "MUA HÀNG",
    items: [
      {
        id: "purchasing-report-dashboard",
        labelKey: "v2.nav.items.purchasingReportDashboard",
        fallback: "Báo cáo mua hàng",
        icon: LayoutDashboard,
        href: "/purchasing-report-dashboard",
        permission: {
          collection: V2ErpResource.PURCHASING_REPORTS,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "purchasing",
        labelKey: "v2.nav.items.purchasing",
        fallback: "Mua hàng",
        icon: FileText,
        href: "/purchasing",
        permission: {
          collection: V2ErpResource.PURCHASE_ORDERS,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "procurement-orders-erp",
        hiddenWhenBranchRestricted: V2ErpResource.PROCUREMENT_ORDERS,
        labelKey: "v2.nav.items.procurementOrdersErp",
        fallback: "Đơn mua chung",
        icon: ShoppingCart,
        href: "/procurement-orders-erp",
        permission: {
          collection: V2ErpResource.PROCUREMENT_ORDERS,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "erp-suppliers",
        labelKey: "v2.nav.items.suppliers",
        fallback: "Nhà cung cấp",
        icon: Building2,
        href: "/erp-suppliers",
        permission: {
          collection: V2ErpResource.BUSINESS_PARTNERS,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "suppliers-v2",
        labelKey: "v2.nav.items.suppliersV2",
        fallback: "Nhà cung cấp (v2)",
        icon: Building2,
        href: "/suppliers-v2",
        adminOnly: true,
        permission: {
          collection: V2ErpResource.BUSINESS_PARTNERS,
          action: V2ErpAction.READ,
        },
      },
    ],
  },
  {
    id: "sec-inventory",
    labelKey: "v2.nav.sections.inventory",
    fallback: "KHO",
    items: [
      {
        id: "inventory-dashboard",
        labelKey: "v2.nav.items.inventoryDashboard",
        fallback: "Tổng quan kho",
        icon: LayoutDashboard,
        href: "/inventory-dashboard",
        permission: {
          collection: V2ErpResource.INVENTORY_ITEMS,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "erp-inventory-vouchers",
        labelKey: "v2.nav.items.erpInventoryVouchers",
        fallback: "Chứng từ kho",
        icon: FileText,
        href: "/erp-inventory-vouchers",
        permission: {
          collection: V2ErpResource.INVENTORY_VOUCHERS,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "erp-inventory-stock",
        labelKey: "v2.nav.items.erpInventoryStock",
        fallback: "Tồn kho",
        icon: Package,
        href: "/erp-inventory-stock",
        permission: {
          collection: V2ErpResource.INVENTORY_ITEMS,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "erp-inventory-tracking",
        labelKey: "v2.nav.items.erpInventoryTrackingGroup",
        fallback: "Theo dõi hàng hoá",
        icon: Layers,
        href: "/erp-inventory-tracking",
        permission: {
          collection: V2ErpResource.INVENTORY_ITEMS,
          action: V2ErpAction.READ,
        },
      },
    ],
  },
  {
    id: "sec-manufacturing",
    labelKey: "v2.nav.sections.manufacturing",
    fallback: "SẢN XUẤT / XƯỞNG",
    items: [
      {
        id: "erp-bom",
        labelKey: "v2.nav.items.erpBom",
        fallback: "Định mức BOM",
        icon: Network,
        href: "/erp-bom",
        permission: {
          collection: V2ErpResource.BOM,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "erp-production",
        labelKey: "v2.nav.items.erpProduction",
        fallback: "Lệnh sản xuất",
        icon: Factory,
        href: "/erp-production",
        permission: {
          collection: V2ErpResource.PRODUCTION,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "erp-finished-goods",
        labelKey: "v2.nav.items.erpFinishedGoods",
        fallback: "Thành phẩm",
        icon: PackageCheck,
        href: "/erp-finished-goods",
        permission: [
          { collection: V2ErpResource.PRODUCTION, action: V2ErpAction.READ },
          {
            collection: V2ErpResource.INVENTORY_ITEMS,
            action: V2ErpAction.READ,
          },
        ],
      },
    ],
  },
  {
    id: "sec-garage",
    labelKey: "v2.nav.sections.garage",
    fallback: "GARAGE",
    processGroup: "garage",
    items: [
      {
        id: "sub-garage-service",
        labelKey: "v2.nav.items.garageGroupService",
        fallback: "Dịch vụ",
        icon: Car,
        href: "/cases-garage",
        children: [
          {
            id: "garage-cases-legacy",
            labelKey: "v2.nav.items.garageCasesLegacy",
            fallback: "Hoạt động garage (legacy)",
            icon: Car,
            href: "/garage-cases-legacy",
            adminOnly: true,
            permission: {
              collection: V2ErpResource.GARAGE,
              action: V2ErpAction.READ,
            },
          },
          {
            id: "cases-garage",
            labelKey: "v2.nav.items.garageCases",
            fallback: "Hoạt động garage",
            icon: Car,
            href: "/cases-garage",
            isV2: true,
            permission: {
              collection: V2ErpResource.GARAGE,
              action: V2ErpAction.READ,
            },
          },
        ],
      },
      {
        id: "sub-garage-customers",
        labelKey: "v2.nav.items.garageGroupCustomers",
        fallback: "Khách hàng",
        icon: Contact,
        href: "/garage-customer-profiles",
        children: [
          {
            id: "garage-customer-profiles",
            labelKey: "v2.nav.items.garageCustomerProfiles",
            fallback: "Khách hàng garage",
            icon: Contact,
            href: "/garage-customer-profiles",
            isV2: true,
            permission: {
              collection: V2ErpResource.GARAGE_CUSTOMERS,
              action: V2ErpAction.READ,
            },
          },
          {
            id: "garage-customer-care",
            labelKey: "v2.nav.items.garageCustomerCare",
            fallback: "Chăm sóc khách Zalo",
            icon: MessageSquareText,
            href: "/garage-customer-care",
            adminOnly: true,
            isV2: true,
            permission: {
              collection: V2ErpResource.GARAGE_CUSTOMER_CARE,
              action: V2ErpAction.READ,
            },
          },
        ],
      },
      {
        id: "sub-garage-accounting",
        labelKey: "v2.nav.items.garageGroupAccounting",
        fallback: "Kế toán Garage",
        icon: Wallet,
        href: "/cashflow-garage",
        children: [
          {
            id: "cashflow-garage",
            labelKey: "v2.nav.items.garageCashflow",
            fallback: "Kế toán Garage",
            icon: Wallet,
            href: "/cashflow-garage",
            isV2: true,
            permission: {
              collection: V2ErpResource.GARAGE_CASHFLOW,
              action: V2ErpAction.READ,
            },
          },
          {
            id: "garage-cashflow-legacy",
            labelKey: "v2.nav.items.garageCashflowLegacy",
            fallback: "Thu chi garage (legacy)",
            icon: Wallet,
            href: "/garage-cashflow-legacy",
            adminOnly: true,
            permission: {
              collection: V2ErpResource.GARAGE_CASHFLOW,
              action: V2ErpAction.READ,
            },
          },
          {
            id: "garage-opex",
            labelKey: "v2.nav.items.garageOpex",
            fallback: "Chi phí vận hành Garage",
            icon: Receipt,
            href: "/garage-opex",
            isV2: true,
            permission: {
              collection: V2ErpResource.GARAGE,
              action: V2ErpAction.READ,
            },
            // Đã là tab "Chi phí vận hành" của Kế toán Garage.
            hiddenWhen: {
              collection: V2ErpResource.GARAGE_CASHFLOW,
              action: V2ErpAction.READ,
            },
          },
          {
            id: "garage-opex-legacy",
            labelKey: "v2.nav.items.garageOpexLegacy",
            fallback: "Chi phí vận hành Garage (legacy)",
            icon: Receipt,
            href: "/garage-opex-legacy",
            adminOnly: true,
            permission: {
              collection: V2ErpResource.GARAGE,
              action: V2ErpAction.READ,
            },
          },
          {
            id: "garage-debts-legacy",
            labelKey: "v2.nav.items.garageDebtsLegacy",
            fallback: "Công nợ garage (legacy)",
            icon: Users,
            href: "/garage-debts-legacy",
            adminOnly: true,
            permission: {
              collection: V2ErpResource.GARAGE_DEBTS,
              action: V2ErpAction.READ,
            },
          },
        ],
      },
      {
        id: "sub-garage-supply",
        labelKey: "v2.nav.items.garageGroupSupply",
        fallback: "Mua hàng & Kho",
        icon: Warehouse,
        href: "/garage-procurement",
        children: [
          {
            id: "garage-procurement",
            labelKey: "v2.nav.items.garageProcurement",
            fallback: "Mua hàng Garage",
            icon: ClipboardList,
            href: "/garage-procurement?tab=requests",
            isV2: true,
            permission: [
              {
                collection: V2ErpResource.GARAGE_PROCUREMENT_REQUESTS,
                action: V2ErpAction.READ,
              },
              {
                collection: V2ErpResource.GARAGE_PROCUREMENT_ORDERS,
                action: V2ErpAction.READ,
              },
            ],
          },
          {
            id: "garage-stock-vouchers",
            labelKey: "v2.nav.items.garageStockVouchers",
            fallback: "Chứng từ kho Garage",
            icon: Package,
            href: "/garage-stock-vouchers",
            isV2: true,
            permission: {
              collection: V2ErpResource.GARAGE_STOCK_VOUCHERS,
              action: V2ErpAction.READ,
            },
          },
          {
            id: "garage-stock-balances",
            labelKey: "v2.nav.items.garageStockBalances",
            fallback: "Tồn kho Garage",
            icon: Warehouse,
            href: "/garage-stock-balances",
            isV2: true,
            permission: {
              collection: V2ErpResource.GARAGE_STOCK_LEDGER,
              action: V2ErpAction.READ,
            },
          },
          {
            id: "garage-items",
            labelKey: "v2.nav.items.garageItems",
            fallback: "Danh mục hàng Garage",
            icon: Boxes,
            href: "/garage-items",
            isV2: true,
            permission: {
              collection: V2ErpResource.GARAGE_ITEMS,
              action: V2ErpAction.READ,
            },
          },
        ],
      },
      {
        id: "sub-garage-branch",
        labelKey: "v2.nav.items.branchBooksGroup",
        fallback: "Sổ sách & Nhân sự",
        icon: Landmark,
        href: `/employees-management?branch=${GARAGE_BRANCH}`,
        children: [...GARAGE_BRANCH_ITEMS],
      },
    ],
  },
  {
    id: "sec-vinfast",
    labelKey: "v2.nav.sections.vinfast",
    fallback: "ĐÀO TRÍ",
    processGroup: "vinfast",
    items: [
      {
        id: "vinfast-parts-stock",
        labelKey: "v2.nav.items.vinfastPartsGroup",
        fallback: "Phụ tùng Vinfast",
        icon: Package,
        href: "/vinfast-parts-stock",
        permission: {
          collection: V2ErpResource.VINFAST,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "sub-vinfast-branch",
        labelKey: "v2.nav.items.branchBooksGroup",
        fallback: "Sổ sách & Nhân sự",
        icon: Landmark,
        href: `/employees-management?branch=${DAO_TRI_BRANCH}`,
        children: [...DAO_TRI_BRANCH_ITEMS],
      },
    ],
  },
  {
    id: "sec-accounting",
    labelKey: "v2.nav.sections.accounting",
    fallback: "KẾ TOÁN",
    processGroup: "accounting",
    items: [
      {
        id: "cashflow-legacy",
        labelKey: "v2.nav.items.cashflow",
        fallback: "Dòng tiền (legacy)",
        icon: Wallet,
        href: "/cashflow-legacy",
        adminOnly: true,
        permission: [
          {
            collection: V2ErpResource.BANK_STATEMENTS,
            action: V2ErpAction.READ,
          },
          {
            collection: V2ErpResource.CASH_STATEMENTS,
            action: V2ErpAction.READ,
          },
        ],
      },
      {
        id: "cashflow-management",
        hiddenWhenBranchRestricted: V2ErpResource.BANK_STATEMENTS,
        labelKey: "v2.nav.items.cashflowManagement",
        fallback: "Sao kê & sổ quỹ",
        icon: Wallet,
        href: "/cashflow-management",
        permission: [
          {
            collection: V2ErpResource.BANK_STATEMENTS,
            action: V2ErpAction.READ,
          },
          {
            collection: V2ErpResource.CASH_STATEMENTS,
            action: V2ErpAction.READ,
          },
        ],
      },
      {
        id: "erp-invoices",
        hiddenWhenBranchRestricted: V2ErpResource.INVOICES,
        labelKey: "v2.nav.items.erpInvoices",
        fallback: "Hóa đơn",
        icon: ReceiptText,
        href: "/erp-invoices",
        permission: {
          collection: V2ErpResource.INVOICES,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "invoices-finance",
        isV2: true,
        hiddenWhenBranchRestricted: V2ErpResource.INVOICES,
        labelKey: "v2.nav.items.invoicesV2",
        fallback: "Hóa đơn điện tử (v2)",
        icon: ReceiptText,
        href: "/invoices-finance",
        adminOnly: true,
        permission: {
          collection: V2ErpResource.INVOICES,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "invoice-debts",
        hiddenWhenBranchRestricted: V2ErpResource.INVOICE_DEBTS,
        labelKey: "v2.nav.items.debts",
        fallback: "Công nợ theo đối tượng",
        icon: Users,
        href: "/invoice-debts",
        permission: [
          { collection: V2ErpResource.INVOICE_DEBTS, action: V2ErpAction.READ },
          { collection: V2ErpResource.INVOICES, action: V2ErpAction.READ },
        ],
      },
      {
        id: "opex",
        labelKey: "v2.nav.items.opex",
        fallback: "Chi phí vận hành",
        icon: Receipt,
        href: "/opex",
        adminOnly: true,
        permission: {
          collection: V2ErpResource.BANK_STATEMENTS,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "settings-accounts",
        labelKey: "v2.nav.items.accounts",
        fallback: "Hệ thống tài khoản",
        icon: Layers,
        href: "/settings-accounts",
        permission: {
          collection: V2ErpResource.ACCOUNTING_CONFIGS,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "journal-entries-finance",
        hiddenWhenBranchRestricted: V2ErpResource.JOURNAL_ENTRIES,
        labelKey: "v2.nav.items.journal",
        fallback: "Nhật ký chung",
        icon: FileText,
        href: "/journal-entries-finance",
        permission: {
          collection: V2ErpResource.JOURNAL_ENTRIES,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "financial-statements-finance",
        hiddenWhenBranchRestricted: V2ErpResource.JOURNAL_ENTRIES,
        labelKey: "v2.nav.items.financialStatementsV2",
        fallback: "Báo cáo tài chính (v2)",
        icon: FileText,
        href: "/financial-statements-finance",
        permission: {
          collection: V2ErpResource.JOURNAL_ENTRIES,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "fixed-assets-finance",
        hiddenWhenBranchRestricted: V2ErpResource.FIXED_ASSETS,
        labelKey: "v2.nav.items.fixedAssets",
        fallback: "Tài sản & công cụ dụng cụ",
        icon: Armchair,
        href: "/fixed-assets-finance",
        permission: {
          collection: V2ErpResource.FIXED_ASSETS,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "posting-rules-finance",
        labelKey: "v2.nav.items.postingRules",
        fallback: "Quy tắc hạch toán",
        icon: Layers,
        href: "/posting-rules-finance",
        permission: {
          collection: V2ErpResource.ACCOUNTING_CONFIGS,
          action: V2ErpAction.READ,
        },
      },
    ],
  },
  {
    id: "sec-admin",
    labelKey: "v2.nav.sections.admin",
    fallback: "QUẢN TRỊ",
    items: [
      {
        id: "employees-management",
        hiddenWhenBranchRestricted: V2ErpResource.EMPLOYEES,
        labelKey: "v2.nav.items.erpEmployees",
        fallback: "Nhân sự",
        icon: UserSquare2,
        href: "/employees-management",
        permission: {
          collection: V2ErpResource.EMPLOYEES,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "file-attachments",
        labelKey: "v2.nav.items.attachments",
        fallback: "Tệp đính kèm",
        icon: Paperclip,
        href: "/file-attachments",
        permission: {
          collection: V2ErpResource.ATTACHMENTS,
          action: V2ErpAction.READ,
        },
      },
    ],
  },
  {
    id: "sec-personal",
    labelKey: "v2.nav.sections.personal",
    fallback: "CÁ NHÂN",
    personalOnly: true,
    items: [
      {
        id: "loans",
        labelKey: "v2.nav.items.loans",
        fallback: "Khoản vay & Dòng tiền",
        icon: Calculator,
        href: "/loans-tool",
        personalOnly: true,
      },
      {
        id: "spreadsheet-personal",
        labelKey: "v2.nav.items.spreadsheetPersonal",
        fallback: "Bảng tính cá nhân",
        icon: FileSpreadsheet,
        href: "/spreadsheet-personal",
        personalOnly: true,
      },
    ],
  },
  {
    id: "sec-settings",
    labelKey: "v2.nav.sections.settings",
    fallback: "HỆ THỐNG",
    items: [
      {
        id: "email-inbox",
        labelKey: "v2.nav.items.emailInbox",
        fallback: "Hộp thư",
        icon: Mail,
        href: "/email-inbox",
        adminOnly: true,
        permission: {
          collection: V2ErpResource.EMAIL_INGEST,
          action: V2ErpAction.READ,
        },
      },
      {
        id: "sub-access-control",
        labelKey: "v2.nav.items.erpAccessControl",
        fallback: "Quản lý truy cập",
        icon: Shield,
        href: "/users-management",
        children: [
          {
            id: "users-management",
            labelKey: "v2.nav.items.users",
            fallback: "Quản lý người dùng",
            icon: Users,
            href: "/users-management",
            permission: {
              collection: V2ErpResource.ADMIN_USERS,
              action: V2ErpAction.MANAGE,
            },
          },
          {
            id: "permission",
            labelKey: "v2.nav.items.phanquyen",
            fallback: "Phân quyền & Vai trò",
            icon: Shield,
            href: "/permission",
            permission: {
              collection: V2ErpResource.ADMIN_USERS,
              action: V2ErpAction.READ,
            },
          },
          {
            id: "erp-activity-logs",
            labelKey: "v2.nav.items.activitylog",
            fallback: "Nhật ký hoạt động",
            icon: FileText,
            href: "/erp-activity-logs",
            permission: {
              collection: V2ErpResource.ACTIVITY_LOGS,
              action: V2ErpAction.READ,
            },
          },
          {
            id: "audit-logs-v2",
            labelKey: "v2.nav.items.auditLogsV2",
            fallback: "Nhật ký hoạt động (v2)",
            icon: FileText,
            href: "/audit-logs-v2",
            adminOnly: true,
            permission: {
              collection: V2ErpResource.ACTIVITY_LOGS,
              action: V2ErpAction.READ,
            },
          },
        ],
      },
      {
        id: "sub-general-settings",
        labelKey: "v2.nav.items.catalog",
        fallback: "Thiết lập chung",
        icon: Settings,
        href: "/settings-branch",
        children: [
          {
            id: "settings-branch",
            labelKey: "v2.nav.items.settingsBranch",
            fallback: "Danh mục Chi nhánh",
            icon: Building2,
            href: "/settings-branch",
            permission: {
              collection: V2ErpResource.ADMIN_USERS,
              action: V2ErpAction.READ,
            },
          },
          {
            id: "settings-bank",
            labelKey: "v2.nav.items.settingsBank",
            fallback: "Danh mục Ngân hàng",
            icon: Landmark,
            href: "/settings-bank",
            permission: {
              collection: V2ErpResource.BANK_STATEMENTS,
              action: V2ErpAction.READ,
            },
          },
          {
            id: "settings-cash-fund",
            labelKey: "v2.nav.items.settingsCashFund",
            fallback: "Danh mục Quỹ",
            icon: Banknote,
            href: "/settings-cash-fund",
            permission: {
              collection: V2ErpResource.CASH_STATEMENTS,
              action: V2ErpAction.READ,
            },
          },
          {
            id: "sys-tags",
            labelKey: "v2.nav.items.sysTags",
            fallback: "Quản lý thẻ",
            icon: Settings,
            href: "/sys-tags",
            permission: {
              collection: V2ErpResource.SYS_TAGS,
              action: V2ErpAction.READ,
            },
          },
          {
            id: "custom-fields",
            labelKey: "v2.nav.items.customFields",
            fallback: "Trường tùy chỉnh",
            icon: Sliders,
            href: "/custom-fields",
            permission: CUSTOM_FIELDS_PERMS,
          },
          {
            id: "vehicle-check-settings",
            labelKey: "v2.nav.items.vehicleCheckSettings",
            fallback: "Cấu hình tiếp nhận xe",
            icon: ClipboardList,
            href: "/vehicle-check-settings",
            adminOnly: true,
            permission: {
              collection: V2ErpResource.GARAGE_VEHICLE_CHECK_TEMPLATES,
              action: V2ErpAction.READ,
            },
          },
        ],
      },
    ],
  },
];
