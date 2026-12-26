import { V2ErpResource } from "@/v2/shared/types";

export interface V2BranchScopedPage {
  /** Tài nguyên quyền quyết định phạm vi chi nhánh của trang. */
  collection: V2ErpResource;
  /** Trang tự hiện nhãn chi nhánh (Nhân sự) thì tắt dải báo chung. */
  banner?: boolean;
  /** Bản toàn công ty chỉ mở cho admin: người khác không có nút "Xem toàn công ty". */
  companyAdminOnly?: boolean;
}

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
    collection: V2ErpResource.JOURNAL_ENTRIES,
  },
  "procurement-orders-erp": { collection: V2ErpResource.PROCUREMENT_ORDERS },
  "fixed-assets-finance": { collection: V2ErpResource.FIXED_ASSETS },
  "invoice-debts-finance": { collection: V2ErpResource.INVOICES },
};
