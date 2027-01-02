import { V2ErpResource } from "@/v2/shared/types/v2-rbac";
import { V2_BRANCH_UNIT } from "@/v2/shared/utils/v2BranchUnits";
import { buildV2BranchNavId } from "@/v2/shared/types/v2-nav.type";
import type { V2PermissionRequirement } from "@/v2/shared/utils/v2PermissionCheck";

/** Một tab của trang đích được tách thành thẻ riêng; tên ở `v2.home.company.tabs.<id>`. */
export interface PageTabDef {
  /** Id dùng trong dữ liệu sơ đồ và trong id thẻ; không đổi giữa bản cũ và bản v2 của trang. */
  id: string;
  /** Giá trị `?tab=` thật của trang đích. */
  tab: string;
  fallback: string;
  /** Luồng nghiệp vụ đi qua tab này: mũi tên của luồng đó nối vào đúng thẻ. */
  flows?: string[];
  /** Tab cần thêm quyền riêng; thiếu quyền thì không vẽ thẻ. */
  permission?: V2PermissionRequirement;
}

const journal = { collection: V2ErpResource.JOURNAL_ENTRIES };
const garageDebts = { collection: V2ErpResource.GARAGE_DEBTS };

/**
 * Mục menu Công nợ (bản V2, theo sổ cái 131/331) của Đào Trí. Khóa nhóm phải khớp `DAO_TRI_BRANCH` của menu;
 * Garage xem ở tab Đối chiếu sổ cái của `cashflow-garage`; `unitProcesses.spec.ts` chặn khi lệch.
 */
export const DAO_TRI_DEBTS_ID = buildV2BranchNavId(
  V2_BRANCH_UNIT.DAO_TRI,
  "invoice-debts-finance",
);
const LEDGER_DEBT_TABS: PageTabDef[] = [
  {
    id: "ledgerReceivable",
    tab: "receivable",
    fallback: "Công nợ phải thu (131)",
  },
  { id: "ledgerPayable", tab: "payable", fallback: "Công nợ phải trả (331)" },
];

/**
 * Tab của các trang nhiều màn, theo id mục menu (bản cũ và bản v2 khai báo riêng vì khóa tab
 * có thể lệch). Chỉ liệt kê tab là màn làm việc khác nhau; tab Tổng quan và tab chỉ lọc cùng
 * một bảng thì không tách. Đổi khóa tab ở trang đích thì sửa ở đây.
 */
export const PAGE_TABS: Record<string, PageTabDef[]> = {
  [DAO_TRI_DEBTS_ID]: LEDGER_DEBT_TABS,
  "garage-procurement": [
    { id: "requests", tab: "requests", fallback: "Đề nghị mua hàng, dịch vụ" },
    { id: "orders", tab: "orders", fallback: "Đơn mua hàng" },
  ],
  "cases-garage": [
    { id: "receptions", tab: "receptions", fallback: "Tiếp nhận xe" },
    {
      id: "cases",
      tab: "cases",
      fallback: "Phiếu dịch vụ",
      flows: ["garage"],
    },
    { id: "workshop", tab: "workshop", fallback: "Tiến độ xưởng" },
  ],
  "cashflow-garage": [
    { id: "vouchers", tab: "vouchers", fallback: "Thu chi" },
    {
      id: "receivable",
      tab: "receivable",
      fallback: "Công nợ phải thu",
      permission: garageDebts,
    },
    {
      id: "payable",
      tab: "payable",
      fallback: "Công nợ phải trả",
      permission: garageDebts,
    },
    { id: "opex", tab: "opex", fallback: "Chi phí vận hành" },
    {
      id: "ledger",
      tab: "ledger",
      fallback: "Đối chiếu sổ cái",
      permission: [
        { collection: V2ErpResource.INVOICE_DEBTS },
        { collection: V2ErpResource.INVOICES },
      ],
    },
  ],
  "garage-customer-care": [
    { id: "careSettings", tab: "settings", fallback: "Cài đặt gửi tin" },
    { id: "careMessages", tab: "messages", fallback: "Nhật ký tin" },
    { id: "careFeedbacks", tab: "feedbacks", fallback: "Đánh giá" },
    { id: "careOptOuts", tab: "optOuts", fallback: "Không nhận tin" },
    { id: "careReport", tab: "report", fallback: "Báo cáo tháng" },
  ],
  "vinfast-parts-stock": [
    { id: "partsCar", tab: "oto", fallback: "Phụ tùng ôtô" },
    { id: "partsBike", tab: "xemay", fallback: "Phụ tùng xe máy" },
  ],
  "garage-stock-balances": [
    { id: "invoiceStock", tab: "invoice-stock", fallback: "Kho hóa đơn" },
  ],
  "erp-invoices": [
    {
      id: "invoiceIn",
      tab: "in",
      fallback: "Hóa đơn mua vào",
      flows: ["purchasing"],
    },
    {
      id: "invoiceOut",
      tab: "out",
      fallback: "Hóa đơn bán ra",
      flows: ["sales", "garage"],
    },
    { id: "invoiceDrafts", tab: "draft", fallback: "Hóa đơn nháp" },
  ],
  "invoices-finance": [
    {
      id: "invoiceIn",
      tab: "in",
      fallback: "Hóa đơn mua vào",
      flows: ["purchasing"],
    },
    {
      id: "invoiceOut",
      tab: "out",
      fallback: "Hóa đơn bán ra",
      flows: ["sales", "garage"],
    },
    { id: "invoiceDrafts", tab: "drafts", fallback: "Hóa đơn nháp" },
  ],
  "cashflow-management": [
    {
      id: "bank",
      tab: "bank",
      fallback: "Sao kê ngân hàng",
      permission: { collection: V2ErpResource.BANK_STATEMENTS },
    },
    {
      id: "cash",
      tab: "cash",
      fallback: "Sổ quỹ",
      permission: { collection: V2ErpResource.CASH_STATEMENTS },
    },
  ],
  "invoice-debts": [
    { id: "debtCustomers", tab: "customers", fallback: "Công nợ khách hàng" },
    { id: "debtSuppliers", tab: "suppliers", fallback: "Công nợ nhà cung cấp" },
  ],
  "financial-statements-finance": [
    {
      id: "b02",
      tab: "b02",
      fallback: "Kết quả kinh doanh",
      permission: journal,
    },
    {
      id: "b03",
      tab: "b03",
      fallback: "Lưu chuyển tiền tệ (B03)",
      permission: [
        { collection: V2ErpResource.BANK_STATEMENTS },
        { collection: V2ErpResource.CASH_STATEMENTS },
      ],
    },
    { id: "b01", tab: "b01", fallback: "Cân đối kế toán", permission: journal },
    {
      id: "trialBalance",
      tab: "trial-balance",
      fallback: "Cân đối phát sinh",
      permission: journal,
    },
  ],
};

export const findPageTab = (
  menuId: string,
  tabId: string,
): PageTabDef | undefined => PAGE_TABS[menuId]?.find((tab) => tab.id === tabId);

/** Tìm theo giá trị `?tab=` thật của trang (dữ liệu quy trình tầng 2 ghi thẳng giá trị này). */
export const findPageTabByKey = (
  menuId: string,
  tabKey: string | undefined,
): PageTabDef | undefined =>
  tabKey ? PAGE_TABS[menuId]?.find((tab) => tab.tab === tabKey) : undefined;

export const pageTabLabelKey = (tab: PageTabDef) =>
  `v2.home.company.tabs.${tab.id}`;
