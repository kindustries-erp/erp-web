import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import {
  V2_BRANCH_STRICT_HEADER,
  V2_BRANCH_UNSCOPED,
  type V2BranchScopeOption,
} from "@/v2/shared/utils/v2PageBranchScope";

export interface V2BranchOption {
  value: string;
  label: string;
}

interface BranchRowDto {
  id: string;
  code: string;
  name: string;
  branchNo?: string | null;
  unitKeys?: string[];
}

/** `unscoped`: lấy đủ chi nhánh dù trang đang khóa một chi nhánh (để đọc `?branch=`). */
const fetchBranchRows = async (unscoped = false): Promise<BranchRowDto[]> => {
  const { data } = await v2HttpClient.get<{
    items?: BranchRowDto[];
    data?: BranchRowDto[];
  }>("/api/v2/branches", {
    params: { page: 1, pageSize: 500, sort: "code" },
    headers: unscoped
      ? { [V2_BRANCH_STRICT_HEADER]: V2_BRANCH_UNSCOPED }
      : undefined,
  });
  return data.items ?? data.data ?? [];
};

/** Chi nhánh điền sẵn trên form */
export interface V2DefaultBranch {
  id: string;
  name: string;
}

/** Chi nhánh cho ô chọn: `GET /branches`, trả `{ items }` hoặc `{ data }` tùy bản API */
export const v2BranchOptionsApi = {
  listBranchOptions: async (): Promise<V2BranchOption[]> => {
    const rows = await fetchBranchRows();
    return rows.map((b) => ({ value: b.id, label: `${b.code} — ${b.name}` }));
  },
  /** Chi nhánh kèm mã và mã số, để nhận diện `?branch=` của trang */
  listBranchScopeOptions: async (): Promise<V2BranchScopeOption[]> =>
    (await fetchBranchRows(true)).map(
      ({ id, code, name, branchNo, unitKeys }) => ({
        id,
        code,
        name,
        branchNo,
        unitKeys,
      }),
    ),
  /** Chi nhánh mặc định của chứng từ garage, do server quyết định */
  garageDefault: async (): Promise<V2DefaultBranch> => {
    const { data } = await v2HttpClient.get<V2DefaultBranch>(
      "/api/v2/branches/garage-default",
    );
    return data;
  },
};
