import { V2ErpResource } from "@/v2/shared/types";

/** Cấu hình trang Chăm sóc khách garage qua Zalo. */
export const customerCareGarageConfig = {
  permissionCollection: V2ErpResource.GARAGE_CUSTOMER_CARE,
  tableIds: {
    messages: "v2-customer-care-garage-messages-table",
    feedbacks: "v2-customer-care-garage-feedbacks-table",
    optOuts: "v2-customer-care-garage-opt-outs-table",
  },
  /** Trang phiếu dịch vụ garage V2 đọc `?open=<id>`. */
  caseUrl: (caseId: string) =>
    `/garage-cases-v2?open=${encodeURIComponent(caseId)}`,
} as const;

export const CUSTOMER_CARE_TABS = [
  "settings",
  "messages",
  "feedbacks",
  "optOuts",
  "report",
] as const;
export type CustomerCareTab = (typeof CUSTOMER_CARE_TABS)[number];
