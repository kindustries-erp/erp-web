import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";

/** Phần phiếu dịch vụ cần để gắn phiếu thu chi. */
export interface GarageCashflowCaseOption {
  id: string;
  caseCode: string;
  licensePlate: string | null;
  customerCode?: string | null;
  customerName: string | null;
  /** Doanh thu (tổng tiền có thuế), dùng cho nút chia theo tỷ trọng. */
  revenue?: number | null;
  /** Còn phải thu của phiếu DV. */
  receivableBalance?: number | null;
  /** Chi phí của phiếu DV (null khi chưa hoàn thành). */
  cost?: number | null;
  /** Số phải trả: chi phí trừ HH chung. */
  payableAmount?: number | null;
  /** Còn phải trả sau các khoản đã chi. */
  remainingPayable?: number | null;
  /** Phải thu khách hàng của phiếu DV. */
  customerReceivable?: number | null;
  /** Phải thu bảo hiểm của phiếu DV. */
  insurerReceivable?: number | null;
  /** Đã có hóa đơn hoặc khách muốn lấy hóa đơn. */
  hasInvoice?: boolean;
}

/** Phần của dòng `GET api/v2/cases-garage` mà lookup đọc. */
interface GarageCashflowCaseLookupRow {
  id: string;
  caseCode: string;
  licensePlate: string | null;
  customerCode?: string | null;
  customerName: string | null;
  totalAmountWithTax?: number | null;
  outstandingAmount?: number | null;
  cost?: number | null;
  payableAmount?: number | null;
  remainingPayable?: number | null;
  customerReceivableAmount?: number | null;
  insurerReceivableAmount?: number | null;
  linkedInvoiceCount?: number | null;
  ojHasInvoice?: boolean | null;
  wantsInvoice?: boolean | null;
}

const PAGE_SIZE = 20;

/** Tìm phiếu dịch vụ theo mã / biển số / khách (`GET api/v2/cases-garage?search=`). */
export const garageCashflowCaseLookupApi = {
  search: async (search: string): Promise<GarageCashflowCaseOption[]> => {
    const { data } = await v2HttpClient.get<
      V2PaginatedResponse<GarageCashflowCaseLookupRow>
    >("/api/v2/cases-garage", {
      params: {
        page: 1,
        pageSize: PAGE_SIZE,
        search: search.trim() || undefined,
      },
    });
    return data.items.map((c) => ({
      id: c.id,
      caseCode: c.caseCode,
      licensePlate: c.licensePlate,
      customerCode: c.customerCode ?? null,
      customerName: c.customerName,
      revenue: c.totalAmountWithTax ?? null,
      receivableBalance: c.outstandingAmount ?? null,
      cost: c.cost ?? null,
      payableAmount: c.payableAmount ?? null,
      remainingPayable: c.remainingPayable ?? null,
      customerReceivable: c.customerReceivableAmount ?? null,
      insurerReceivable: c.insurerReceivableAmount ?? null,
      hasInvoice:
        (c.linkedInvoiceCount ?? 0) > 0 || !!c.ojHasInvoice || !!c.wantsInvoice,
    }));
  },
};
