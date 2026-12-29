import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import {
  GARAGE_CASE_CANCELLED_STATUS_NAME,
  GarageCaseColumnKey,
} from "@/v2/core/cases-garage";
import { TextFilterOperator } from "@/v2/shared/types/v2-table";
import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";

/** Phần phiếu dịch vụ cần để gắn phiếu thu chi. */
export interface GarageCashflowCaseOption {
  id: string;
  caseCode: string;
  /** Mã và tên trạng thái phiếu DV; bỏ trống khi nơi mở drawer không có. */
  status?: string | null;
  statusName?: string | null;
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
  status?: string | null;
  statusName?: string | null;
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

/** Phiếu đã hủy không gắn thu chi được nên bỏ ngay từ API, đủ dòng cho mỗi lần tìm. */
const EXCLUDE_CANCELLED = JSON.stringify({
  [GarageCaseColumnKey.STATUS_NAME]: {
    operator: TextFilterOperator.NOT_EQUALS,
    value: GARAGE_CASE_CANCELLED_STATUS_NAME,
  },
});

/** Tìm phiếu dịch vụ theo mã / biển số / khách (`GET api/v2/cases-garage?search=`), trừ phiếu đã hủy. */
export const garageCashflowCaseLookupApi = {
  search: async (search: string): Promise<GarageCashflowCaseOption[]> => {
    const { data } = await v2HttpClient.get<
      V2PaginatedResponse<GarageCashflowCaseLookupRow>
    >("/api/v2/cases-garage", {
      params: {
        page: 1,
        pageSize: PAGE_SIZE,
        search: search.trim() || undefined,
        column_operators: EXCLUDE_CANCELLED,
      },
    });
    return data.items.map((c) => ({
      id: c.id,
      caseCode: c.caseCode,
      status: c.status ?? null,
      statusName: c.statusName ?? null,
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
