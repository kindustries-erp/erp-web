import type { V2TableQuery } from "@/v2/shared/types/v2-table";

/** Khóa React Query của họ customer-care-garage. */
export const customerCareKeys = {
  all: ["v2-customer-care-garage"] as const,
  settings: () => [...customerCareKeys.all, "settings"] as const,
  connection: () => [...customerCareKeys.all, "connection"] as const,
  recipients: () => [...customerCareKeys.all, "recipients"] as const,
  messages: (query: V2TableQuery) =>
    [...customerCareKeys.all, "messages", query] as const,
  feedbacks: (query: V2TableQuery) =>
    [...customerCareKeys.all, "feedbacks", query] as const,
  optOuts: (query: V2TableQuery, includeRevoked: boolean) =>
    [...customerCareKeys.all, "opt-outs", includeRevoked, query] as const,
  report: (month: string) =>
    [...customerCareKeys.all, "report", month] as const,
};
