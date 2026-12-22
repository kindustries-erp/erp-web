import { flowRequest } from "@/v2/shared/api/flowResult";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  CaseVoucherListResponse,
  CaseVoucherRow,
  CreateCaseVoucherPayload,
} from "../domain/caseVoucher.type";

import { branchHeaders } from "./garageRequest";

const BASE = "/api/v2/cashflow-garage/vouchers";
/** Trần trang của API phiếu thu chi; một phiếu dịch vụ hiếm khi có nhiều phiếu hơn. */
export const CASE_VOUCHER_PAGE_SIZE = 200;

/** Phiếu thu chi garage V2 theo phiếu dịch vụ: đọc danh sách và tạo mới. */
export const caseVouchersApi = {
  listByCase: async (
    caseId: string,
    branchId?: string,
  ): Promise<CaseVoucherListResponse> => {
    const { data } = await v2HttpClient.get<CaseVoucherListResponse>(BASE, {
      params: { caseId, page: 1, pageSize: CASE_VOUCHER_PAGE_SIZE },
      ...branchHeaders(branchId),
    });
    return data;
  },

  /** `data` là phiếu mới, `balances` là số dư nợ của phiếu dịch vụ sau khi ghi. */
  create: (payload: CreateCaseVoucherPayload) =>
    flowRequest<CaseVoucherRow>({ url: BASE, body: payload }),
};
