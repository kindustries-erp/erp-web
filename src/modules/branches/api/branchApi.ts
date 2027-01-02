import axiosInstance from "@/core/api/axiosInstance";
import { dedupeRequest } from "@/shared/utils/requestCache";

export interface Branch {
  id: string;
  code: string;
  name: string;
  is_active?: boolean;
  /** Mã số 2 chữ số, phần XX trong mã tài khoản con; null là chưa đặt */
  branchNo?: string | null;
}

export interface CreateBranchDto {
  code: string;
  name: string;
  is_active?: boolean;
  /** Bắt buộc khi tạo (2 chữ số); khi sửa bỏ qua thì giữ nguyên */
  branchNo?: string;
}

export type UpdateBranchDto = Partial<CreateBranchDto>;

function normalizeBranch(item: any): Branch {
  return {
    id: item.id,
    code: item.code ?? item.branch_code ?? "",
    name: item.name ?? item.branch_name ?? "",
    // API v2 trả isActive; giữ fallback is_active cho phản hồi cũ.
    is_active: (item.isActive ?? item.is_active) !== false,
    branchNo: item.branchNo ?? null,
  };
}

export async function getBranchesApi(): Promise<Branch[]> {
  return dedupeRequest("branches:list", async () => {
    const { data } = await axiosInstance.get<{ items?: any[]; data?: any[] }>(
      "/api/v2/branches",
      { params: { page: 1, pageSize: 500, sort: "code" } },
    );
    const items = Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.data)
        ? data.data
        : [];
    return items.map(normalizeBranch);
  });
}

export async function getBranchOptionsApi(): Promise<
  Array<{ value: string; label: string }>
> {
  const branches = await getBranchesApi();
  return branches.map((b) => ({ value: b.id, label: `${b.code} — ${b.name}` }));
}

export async function createBranchApi(dto: CreateBranchDto): Promise<Branch> {
  const { data } = await axiosInstance.post<{ message: string; data: any }>(
    "/api/v2/branches",
    dto,
  );
  return normalizeBranch(data.data);
}

export async function updateBranchApi(
  id: string,
  dto: UpdateBranchDto,
): Promise<Branch> {
  const { data } = await axiosInstance.patch<{ message: string; data: any }>(
    `/api/v2/branches/${id}`,
    dto,
  );
  return normalizeBranch(data.data);
}

export async function deleteBranchApi(id: string): Promise<void> {
  await axiosInstance.delete(`/api/v2/branches/${id}`);
}

/** Nhóm đơn vị trên menu, trùng `BRANCH_UNIT_KEYS` của erp-api. */
export const BRANCH_UNIT_KEYS = ["garage", "dao-tri", "le-van-luong"] as const;
export type BranchUnitKey = (typeof BRANCH_UNIT_KEYS)[number];

export interface BranchUnit {
  unitKey: BranchUnitKey;
  /** null: nhóm chưa gắn chi nhánh */
  branchId: string | null;
  branchName: string | null;
}

const BRANCH_UNITS_URL = "/api/v2/branches/units";

export async function getBranchUnitsApi(): Promise<BranchUnit[]> {
  const { data } = await axiosInstance.get<{ items: BranchUnit[] }>(
    BRANCH_UNITS_URL,
  );
  return data.items;
}

export async function assignBranchUnitApi(
  unitKey: BranchUnitKey,
  branchId: string,
): Promise<void> {
  await axiosInstance.put(`${BRANCH_UNITS_URL}/${unitKey}`, { branchId });
}
