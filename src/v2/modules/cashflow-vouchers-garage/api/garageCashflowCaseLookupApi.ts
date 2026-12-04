import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";

/** Phần phiếu dịch vụ cần để gắn phiếu thu chi. */
export interface GarageCashflowCaseOption {
  id: string;
  caseCode: string;
  licensePlate: string | null;
  customerName: string | null;
}

const PAGE_SIZE = 20;

/** Tìm phiếu dịch vụ theo mã / biển số / khách (`GET api/v2/cases-garage?search=`). */
export const garageCashflowCaseLookupApi = {
  search: async (search: string): Promise<GarageCashflowCaseOption[]> => {
    const { data } = await v2HttpClient.get<
      V2PaginatedResponse<GarageCashflowCaseOption>
    >("/api/v2/cases-garage", {
      params: {
        page: 1,
        pageSize: PAGE_SIZE,
        search: search.trim() || undefined,
      },
    });
    return data.items.map(({ id, caseCode, licensePlate, customerName }) => ({
      id,
      caseCode,
      licensePlate,
      customerName,
    }));
  },
};
