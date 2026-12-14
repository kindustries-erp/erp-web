import type {
  ChecklistDraft,
  ReceptionCheckSection,
  ReceptionDetail,
  ReceptionFormValue,
  ReceptionListItem,
  ReceptionPhoto,
  ReceptionStage,
  ReceptionStatus,
} from "@/v2/core/vehicle-receptions";
import { toSaveChecksPayload } from "@/v2/core/vehicle-receptions";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";
import {
  TableSortState,
  type V2FilterOption,
  type V2TableQuery,
} from "@/v2/shared/types/v2-table";
import { toFetchOptionsResult } from "@/v2/shared/utils/v2FetchOptionsAdapter";
import { toV2ZaloPhone } from "@/v2/shared/utils/v2Phone";

export const RECEPTIONS_BASE = "/api/v2/cases-garage/receptions";
/** Chi nhánh ERP gắn cho phiếu dịch vụ tạo từ phiếu tiếp nhận (trùng header của API garage v2). */
const ERP_BRANCH_HEADER = "x-erp-branch-id";
const OPTIONS_PAGE_SIZE = 20;

interface Envelope<T> {
  message?: string;
  data: T;
}

const json = (record: object) =>
  Object.keys(record).length ? JSON.stringify(record) : undefined;

/** Query bảng V2 → tham số list; `status` lấy từ bộ lọc nhanh. */
export const toReceptionListParams = (
  query: V2TableQuery,
  status?: ReceptionStatus,
) => ({
  page: query.page,
  pageSize: query.pageSize,
  search: query.search?.trim() || undefined,
  sort:
    query.sorts
      .map(
        (s) =>
          `${s.direction === TableSortState.DESC ? "-" : ""}${s.columnKey}`,
      )
      .join(",") || undefined,
  column_filters: json(query.columnFilters),
  column_search: json(query.columnSearch),
  column_operators: json(query.columnOperators),
  date_ranges: json(query.dateRanges),
  status,
});

const blank = (v: string) => v.trim() || null;

/** Form → body API. Biển số viết hoa, chuỗi trống gửi null. */
export const toReceptionPayload = (f: ReceptionFormValue) => ({
  bodyType: f.bodyType,
  caseId: f.caseId,
  customerId: f.customerId,
  customerCode: blank(f.customerCode),
  customerName: f.customerName.trim(),
  // API nhận `84xxxxxxxxx`; form chặn lưu khi chưa đủ 9 số.
  customerPhone: toV2ZaloPhone(f.customerPhone) ?? f.customerPhone,
  licensePlate: f.licensePlate.trim().toUpperCase(),
  vehicleBrandName: blank(f.vehicleBrandName),
  vehicleModelName: blank(f.vehicleModelName),
  odometerKm: f.odometerKm,
  fuelLevel: f.fuelLevel,
  customerRequest: blank(f.customerRequest),
  advisorNotes: blank(f.advisorNotes),
  testDriveConsent: f.testDriveConsent,
});

/** Dữ liệu điền sẵn phiếu dịch vụ từ phiếu tiếp nhận (khớp `CreateCaseDto` của API). */
export interface ReceptionCaseDraft {
  licensePlate: string;
  vehicleBrandName?: string;
  vehicleModelName?: string;
  customerId?: string;
  customerCode?: string;
  customerName?: string;
  customerPhone?: string;
  requestDescription?: string;
  receivedAt?: string;
  extraData?: {
    reception?: {
      id: string;
      receptionNo: string;
      odometerKm: number | null;
      fuelLevel: number | null;
    };
  };
}

export interface UploadPhotosInput {
  stage: ReceptionStage;
  angle: string;
  checkId?: string | null;
  files: File[];
}

const one = async <T>(p: Promise<{ data: Envelope<T> }>) => (await p).data.data;

export const vehicleReceptionsGarageApi = {
  list: async (query: V2TableQuery, status?: ReceptionStatus) => {
    const { data } = await v2HttpClient.get<
      V2PaginatedResponse<ReceptionListItem>
    >(RECEPTIONS_BASE, { params: toReceptionListParams(query, status) });
    return { items: data.items ?? [], total: data.pagination?.total ?? 0 };
  },
  /** Phiếu tiếp nhận gắn với một phiếu dịch vụ (kể cả phiếu đã hủy), mới nhất trước. */
  listByCase: async (caseId: string) => {
    const { data } = await v2HttpClient.get<
      V2PaginatedResponse<ReceptionListItem>
    >(RECEPTIONS_BASE, {
      params: { caseId, page: 1, pageSize: 20, sort: "-createdAt" },
    });
    return data.items ?? [];
  },
  options: async (params: {
    columnKey: string;
    search?: string;
    pageParam?: number;
    filtersStr?: string;
  }) => {
    const { data } = await v2HttpClient.get<
      V2PaginatedResponse<V2FilterOption>
    >(`${RECEPTIONS_BASE}/column-options`, {
      params: {
        column: params.columnKey,
        search: params.search,
        page: params.pageParam,
        pageSize: OPTIONS_PAGE_SIZE,
        filters: params.filtersStr,
      },
    });
    return toFetchOptionsResult(data);
  },
  get: (id: string) =>
    one<ReceptionDetail>(v2HttpClient.get(`${RECEPTIONS_BASE}/${id}`)),
  create: (form: ReceptionFormValue) =>
    one<ReceptionDetail>(
      v2HttpClient.post(RECEPTIONS_BASE, toReceptionPayload(form)),
    ),
  update: (id: string, form: ReceptionFormValue) =>
    one<ReceptionDetail>(
      v2HttpClient.patch(`${RECEPTIONS_BASE}/${id}`, toReceptionPayload(form)),
    ),
  saveChecks: (
    id: string,
    stage: ReceptionStage,
    sections: ReceptionCheckSection[],
    draft: ChecklistDraft,
  ) =>
    one<ReceptionDetail>(
      v2HttpClient.put(
        `${RECEPTIONS_BASE}/${id}/checks/${stage}`,
        toSaveChecksPayload(sections, draft),
      ),
    ),
  receive: (id: string) =>
    one<ReceptionDetail>(v2HttpClient.post(`${RECEPTIONS_BASE}/${id}/receive`)),
  deliver: (id: string) =>
    one<ReceptionDetail>(v2HttpClient.post(`${RECEPTIONS_BASE}/${id}/deliver`)),
  /** Dữ liệu điền sẵn cho form tạo phiếu dịch vụ (khách, xe, yêu cầu); 409 nếu phiếu đã gắn RO. */
  caseDraft: (id: string) =>
    one<ReceptionCaseDraft>(
      v2HttpClient.get(`${RECEPTIONS_BASE}/${id}/case-draft`),
    ),
  /**
   * Tạo phiếu dịch vụ từ form (đã điền sẵn và người dùng chỉnh) rồi gắn vào phiếu tiếp nhận.
   * Trả chi tiết phiếu tiếp nhận (đã có `caseId`, `caseCode`).
   */
  /** Có `branchId` thì phiếu dịch vụ thuộc chi nhánh đó, nhờ vậy hiện trên bảng xưởng lọc theo chi nhánh. */
  createCase: (id: string, payload: object, branchId?: string) =>
    one<ReceptionDetail>(
      v2HttpClient.post(
        `${RECEPTIONS_BASE}/${id}/create-case`,
        payload,
        branchId ? { headers: { [ERP_BRANCH_HEADER]: branchId } } : undefined,
      ),
    ),
  cancel: (id: string, reason: string) =>
    one<ReceptionDetail>(
      v2HttpClient.post(`${RECEPTIONS_BASE}/${id}/cancel`, { reason }),
    ),
  remove: async (id: string) => {
    await v2HttpClient.delete(`${RECEPTIONS_BASE}/${id}`);
  },
  uploadPhotos: (id: string, input: UploadPhotosInput) => {
    const body = new FormData();
    body.append("stage", input.stage);
    body.append("angle", input.angle);
    if (input.checkId) body.append("checkId", input.checkId);
    input.files.forEach((f) => body.append("files", f, f.name));
    // v2HttpClient mặc định JSON: thiếu header này axios biến FormData thành JSON (file thành {}).
    return one<ReceptionPhoto[]>(
      v2HttpClient.post(`${RECEPTIONS_BASE}/${id}/photos`, body, {
        headers: { "Content-Type": "multipart/form-data" },
      }),
    );
  },
  deletePhoto: async (id: string, photoId: string) => {
    await v2HttpClient.delete(`${RECEPTIONS_BASE}/${id}/photos/${photoId}`);
  },
  /** Nội dung ảnh qua API (có JWT), dùng cho ảnh thu nhỏ và bản in. */
  photoBlob: async (id: string, photoId: string) =>
    (
      await v2HttpClient.get<Blob>(
        `${RECEPTIONS_BASE}/${id}/photos/${photoId}/content`,
        { responseType: "blob" },
      )
    ).data,
};
