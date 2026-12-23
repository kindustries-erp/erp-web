import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  ApprovalInboxCount,
  ApprovalInboxExtra,
  ApprovalInboxListParams,
  ApprovalInboxListResponse,
  ApprovalInboxRow,
} from "./approvalsInbox.dto";

const BASE = "/api/v2/approvals-inbox";
const BRANCH_HEADER = "x-erp-branch-id";
/** Trang của API tối đa 100 dòng. */
const MAX_PAGE_SIZE = 100;

const branchHeaders = (branchId?: string) =>
  branchId ? { headers: { [BRANCH_HEADER]: branchId } } : {};

export interface ApprovalInboxList {
  items: ApprovalInboxRow[];
  total: number;
  extra: ApprovalInboxExtra;
}

export const approvalsInboxApi = {
  async list(params: ApprovalInboxListParams): Promise<ApprovalInboxList> {
    const res = await v2HttpClient.get<ApprovalInboxListResponse>(BASE, {
      params: {
        page: params.page,
        pageSize: Math.min(params.pageSize, MAX_PAGE_SIZE),
        ...(params.docType ? { docType: params.docType } : {}),
      },
      ...branchHeaders(params.branchId),
    });
    return {
      items: res.data.items ?? [],
      total: res.data.pagination?.total ?? 0,
      extra: res.data.extraData ?? { truncatedTypes: [], sourceLimit: 0 },
    };
  },

  async count(branchId?: string): Promise<ApprovalInboxCount> {
    const res = await v2HttpClient.get<ApprovalInboxCount>(
      `${BASE}/count`,
      // Số đếm tự làm mới ở nền: lỗi mạng không bật thông báo lỗi lên màn hình.
      { ...branchHeaders(branchId), _silentError: true },
    );
    return {
      total: res.data.total ?? 0,
      byType: res.data.byType ?? {},
      types: res.data.types ?? [],
    };
  },
};
