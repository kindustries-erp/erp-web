import { flowRequest } from "@/v2/shared/api/flowResult";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { GarageCashflowRow } from "./dtos/garageCashflow.dto";
import type {
  GarageStatementCandidatesDto,
  GarageStatementCandidatesQuery,
  GarageStatementLinkDto,
  GarageStatementVoucherRef,
} from "./dtos/garageCashflowStatement.dto";
import { GARAGE_CASHFLOW_BASE } from "./garageCashflowApi";

const url = (id: string, tail: string) =>
  `${GARAGE_CASHFLOW_BASE}/${id}/${tail}`;

/** Dòng sao kê, sổ quỹ V2 của một phiếu thu chi garage: xem, tìm, gắn, gỡ. */
export const garageCashflowStatementApi = {
  get: async (id: string) =>
    (await v2HttpClient.get<GarageStatementLinkDto>(url(id, "management-link")))
      .data,
  candidates: async (
    voucher: GarageStatementVoucherRef,
    query: GarageStatementCandidatesQuery,
  ) => {
    const saved = typeof voucher === "string";
    const { data } = await v2HttpClient.get<GarageStatementCandidatesDto>(
      saved
        ? url(voucher, "management-candidates")
        : `${GARAGE_CASHFLOW_BASE}/management-candidates`,
      {
        params: {
          ...(saved ? {} : voucher),
          ...query,
          search: query.search.trim() || undefined,
        },
      },
    );
    return data;
  },
  link: (id: string, managementVoucherId: string) =>
    flowRequest<GarageCashflowRow>({
      url: url(id, "management-link"),
      body: { managementVoucherId },
    }),
  /** `dryRun`: chỉ tính những gì sẽ bị gỡ, không ghi. */
  unlink: (id: string, dryRun = false) =>
    flowRequest<GarageCashflowRow>({
      url: url(id, "management-link"),
      method: "DELETE",
      ...(dryRun ? { body: { dryRun } } : {}),
    }),
};
