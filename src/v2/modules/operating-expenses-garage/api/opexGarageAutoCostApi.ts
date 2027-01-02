import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { OPEX_GARAGE_BASE } from "./operatingExpensesGarageApi";

/** Chi phí lấy từ phân hệ khác, không nhập tay: khấu hao (sổ tài sản), nhân sự (bảng lương). */
export type OpexAutoCostKind = "depreciation" | "payroll";

export interface OpexAutoCostMonth {
  /** `YYYY-MM` */
  period: string;
  amount: number;
}

/** Số từng tháng của Garage, chỉ gồm tháng đã chốt. */
export const opexGarageAutoCostApi = {
  list: async (
    kind: OpexAutoCostKind,
    from: string,
    to: string,
  ): Promise<OpexAutoCostMonth[]> => {
    const { data } = await v2HttpClient.get<
      OpexAutoCostMonth[] | { data?: OpexAutoCostMonth[] }
    >(`${OPEX_GARAGE_BASE}/${kind}`, { params: { from, to } });
    return Array.isArray(data) ? data : (data.data ?? []);
  },
};
