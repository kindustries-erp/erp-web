import type { ApprovalInboxListParams } from "../approvalsInbox.dto";

export const approvalsInboxKeys = {
  all: ["v2-approvals-inbox"] as const,
  list: (params: ApprovalInboxListParams) =>
    [...approvalsInboxKeys.all, "list", params] as const,
  count: (branchId?: string) =>
    [...approvalsInboxKeys.all, "count", branchId ?? ""] as const,
};
