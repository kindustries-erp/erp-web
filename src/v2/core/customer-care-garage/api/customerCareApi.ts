import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { toV2ZaloPhone } from "@/v2/shared/utils/v2Phone";
import type {
  CareCampaign,
  CareFeedbackHandlingStatus,
  CareFeedbackRow,
  CareMessageRow,
  CareMonthlyReport,
  CareNotifyRecipient,
  CareOptOutRow,
  CareSetting,
  CareSettingPatch,
  CareSendNowResult,
  CareTestSendResult,
  ZaloConnectionInfo,
} from "../domain/customerCare";

export const CUSTOMER_CARE_BASE = "/api/v2/customer-care-garage";

interface Envelope<T> {
  data: T;
}

export interface CareListResult<T> {
  items: T[];
  total: number;
}

const one = async <T>(p: Promise<{ data: Envelope<T> }>) => (await p).data.data;

/**
 * Query bảng V2 → tham số API. Lọc cột chỉ áp các cột trong `filterParams`
 * (khóa cột → tên tham số API), nhiều giá trị gửi dạng `A,B`.
 */
export function toCareListParams(
  query: V2TableQuery,
  filterParams: Record<string, string> = {},
): Record<string, string | number | undefined> {
  const params: Record<string, string | number | undefined> = {
    page: query.page,
    pageSize: query.pageSize,
    search: query.search?.trim() || undefined,
  };
  for (const [column, param] of Object.entries(filterParams)) {
    const values = query.columnFilters?.[column] ?? [];
    if (values.length > 0) params[param] = values.join(",");
  }
  return params;
}

const list = async <T>(
  path: string,
  query: V2TableQuery,
  filterParams: Record<string, string>,
  extra: Record<string, string> = {},
): Promise<CareListResult<T>> => {
  const { data } = await v2HttpClient.get<V2PaginatedResponse<T>>(
    `${CUSTOMER_CARE_BASE}/${path}`,
    { params: { ...toCareListParams(query, filterParams), ...extra } },
  );
  return { items: data.items ?? [], total: data.pagination?.total ?? 0 };
};

/** Khóa cột bảng → tham số lọc của API. */
export const CARE_MESSAGE_FILTERS = { status: "status", campaign: "campaign" };
export const CARE_FEEDBACK_FILTERS = { handlingStatus: "handlingStatus" };
export const CARE_OPT_OUT_FILTERS = { source: "source" };

/** Client `api/v2/customer-care-garage`. Không bao giờ nhận hay gửi token Zalo. */
export const customerCareApi = {
  listSettings: () =>
    one(
      v2HttpClient.get<Envelope<CareSetting[]>>(
        `${CUSTOMER_CARE_BASE}/settings`,
      ),
    ),
  updateSetting: (key: CareCampaign, patch: CareSettingPatch) =>
    one(
      v2HttpClient.patch<Envelope<CareSetting>>(
        `${CUSTOMER_CARE_BASE}/settings/${key}`,
        patch,
      ),
    ),
  testSend: (key: CareCampaign, phoneLocal: string) =>
    one(
      v2HttpClient.post<Envelope<CareTestSendResult>>(
        `${CUSTOMER_CARE_BASE}/settings/${key}/test-send`,
        { phone: toV2ZaloPhone(phoneLocal) ?? phoneLocal },
      ),
    ),
  connection: () =>
    one(
      v2HttpClient.get<Envelope<ZaloConnectionInfo>>(
        `${CUSTOMER_CARE_BASE}/zalo/connection`,
      ),
    ),
  notifyRecipients: () =>
    one(
      v2HttpClient.get<Envelope<CareNotifyRecipient[]>>(
        `${CUSTOMER_CARE_BASE}/notify-recipients`,
      ),
    ),
  listMessages: (query: V2TableQuery) =>
    list<CareMessageRow>("messages", query, CARE_MESSAGE_FILTERS),
  listFeedbacks: (query: V2TableQuery) =>
    list<CareFeedbackRow>("feedbacks", query, CARE_FEEDBACK_FILTERS),
  updateFeedbackHandling: (
    id: string,
    body: { handlingStatus: CareFeedbackHandlingStatus; handlingNote?: string },
  ) =>
    one(
      v2HttpClient.patch<Envelope<CareFeedbackRow>>(
        `${CUSTOMER_CARE_BASE}/feedbacks/${id}/handling`,
        body,
      ),
    ),
  listOptOuts: (query: V2TableQuery, includeRevoked: boolean) =>
    list<CareOptOutRow>("opt-outs", query, CARE_OPT_OUT_FILTERS, {
      includeRevoked: String(includeRevoked),
    }),
  createOptOut: (body: { phoneLocal: string; reason: string }) =>
    one(
      v2HttpClient.post<Envelope<CareOptOutRow>>(
        `${CUSTOMER_CARE_BASE}/opt-outs`,
        {
          phone: toV2ZaloPhone(body.phoneLocal) ?? body.phoneLocal,
          reason: body.reason.trim() || undefined,
        },
      ),
    ),
  /** Gửi ngay một tin đang chờ; API chặn ngoài khung giờ gửi (409). */
  sendNow: (id: string) =>
    one(
      v2HttpClient.post<Envelope<CareSendNowResult>>(
        `${CUSTOMER_CARE_BASE}/messages/${id}/send-now`,
      ),
    ),
  revokeOptOut: (id: string, reason: string) =>
    one(
      v2HttpClient.delete<Envelope<CareOptOutRow>>(
        `${CUSTOMER_CARE_BASE}/opt-outs/${id}`,
        { data: { reason: reason.trim() || undefined } },
      ),
    ),
  monthlyReport: (month: string) =>
    one(
      v2HttpClient.get<Envelope<CareMonthlyReport>>(
        `${CUSTOMER_CARE_BASE}/reports/monthly`,
        { params: { month } },
      ),
    ),
};

export type CustomerCareApi = typeof customerCareApi;
