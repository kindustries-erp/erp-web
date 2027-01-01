import { V2ErpResource } from "@/v2/shared/types";

export interface V2BranchScopedPage {
  /**
   * Tài nguyên quyền quyết định phạm vi chi nhánh của trang. Trang mở được bằng nhiều quyền thì
   * khai báo danh sách: lấy tài nguyên đầu tiên người xem đọc được.
   */
  collection: V2ErpResource | readonly V2ErpResource[];
  /** Trang tự hiện nhãn chi nhánh (Nhân sự) thì tắt dải báo chung. */
  banner?: boolean;
  /** Bản toàn công ty chỉ mở cho admin: người khác không có nút "Xem toàn công ty". */
  companyAdminOnly?: boolean;
}

/** Báo cáo tài chính: B01, B02 theo nhật ký; B03 theo sao kê hoặc sổ quỹ. */
export const FINANCIAL_STATEMENTS_RESOURCES: readonly V2ErpResource[] = [
  V2ErpResource.JOURNAL_ENTRIES,
  V2ErpResource.BANK_STATEMENTS,
  V2ErpResource.CASH_STATEMENTS,
];

/**
 * Trang dùng chung bảng giữa kế toán tổng và các nhóm đơn vị (Đào Trí…): mở kèm `?branch=<mã>`
 * thì chỉ hiện dữ liệu của chi nhánh đó. Thêm trang ở đây phải đi kèm API có lọc chi nhánh
 * (`@BranchScoped` phía erp-api) và tiền tố trong `V2_BRANCH_SCOPED_API_PREFIXES`.
 */
export const V2_BRANCH_SCOPED_PAGES: Readonly<
  Record<string, V2BranchScopedPage>
> = {
  "employees-management": {
    collection: V2ErpResource.EMPLOYEES,
    banner: false,
  },
  "invoices-finance": {
    collection: V2ErpResource.INVOICES,
    companyAdminOnly: true,
  },
  "cashflow-management": { collection: V2ErpResource.BANK_STATEMENTS },
  "journal-entries-finance": { collection: V2ErpResource.JOURNAL_ENTRIES },
  "financial-statements-finance": {
    collection: FINANCIAL_STATEMENTS_RESOURCES,
  },
  "procurement-orders-erp": { collection: V2ErpResource.PROCUREMENT_ORDERS },
  "fixed-assets-finance": { collection: V2ErpResource.FIXED_ASSETS },
  "attendance-management": { collection: V2ErpResource.ATTENDANCE },
  "payroll-finance": { collection: V2ErpResource.PAYROLL },
  "social-insurance-finance": {
    collection: V2ErpResource.SOCIAL_INSURANCE,
  },
  "invoice-debts-finance": { collection: V2ErpResource.INVOICES },
};
