import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { OPEX_GARAGE_BASE } from "./operatingExpensesGarageApi";

export interface OpexDepreciationMonth {
  /** `YYYY-MM` */
  period: string;
  amount: number;
}

/** Khấu hao từng tháng của Garage, lấy từ các tháng đã chốt ở sổ tài sản. */
export const opexGarageDepreciationApi = {
  list: async (from: string, to: string): Promise<OpexDepreciationMonth[]> => {
    const { data } = await v2HttpClient.get<
      OpexDepreciationMonth[] | { data?: OpexDepreciationMonth[] }
    >(`${OPEX_GARAGE_BASE}/depreciation`, { params: { from, to } });
    return Array.isArray(data) ? data : (data.data ?? []);
  },
};
