import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";
import type { V2SummaryMetric } from "@/v2/shared/types/v2-table";
import type { EmployeeRecord } from "../../domain/employee";

/** Hình dạng request/response của `/api/v2/employees` (khớp backend, không phụ thuộc V1) */
export type EmployeeListResultDto = V2PaginatedResponse<EmployeeRecord> & {
  summaries?: Record<string, V2SummaryMetric | null>;
};

export interface EmployeeEnvelopeDto {
  message: string;
  data: EmployeeRecord;
}

export interface EmployeeNationalIdEnvelopeDto {
  message: string;
  data: { nationalId: string | null };
}

export interface ColumnOptionDto {
  label: string;
  value: string;
}

export type ColumnOptionsResultDto = V2PaginatedResponse<ColumnOptionDto>;

/**
 * Payload tạo/sửa. Không có mã nhân viên: hệ thống tự cấp khi tạo và không cho sửa. Khi sửa, trường nullable gửi `null` để xóa giá trị;
 * khi tạo, trường rỗng bị bỏ khỏi payload.
 */
export interface EmployeePayloadDto {
  fullName: string;
  status: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  notes?: string | null;
  birthDate?: string | null;
  startDate?: string | null;
  leaveDate?: string | null;
  jobTitle?: string | null;
  /** Mã phòng ban trong danh mục `GET /api/v2/employees/catalog` */
  department?: string | null;
  employmentType?: string | null;
  /** Các chi nhánh làm việc; `[]` xóa hết chi nhánh */
  branchIds?: string[];
  nationalId?: string | null;
  bankId?: string | null;
  bankAccountNumber?: string | null;
  bankAccountName?: string | null;
  bankBranch?: string | null;
}

/** Một mục danh mục cố định (mã + nhãn) */
export interface EmployeeCatalogItemDto {
  code: string;
  label: string;
}

/** `GET /api/v2/employees/catalog`: phòng ban và hình thức làm việc */
export interface EmployeeCatalogDto {
  departments: EmployeeCatalogItemDto[];
  employmentTypes: EmployeeCatalogItemDto[];
}

/** Chi nhánh dùng cho ô chọn (từ `/api/v2/branches`) */
export interface EmployeeBranchOptionDto {
  id: string;
  code: string;
  name: string;
  /** Mã số chi nhánh (2 chữ số), dùng để nhận chi nhánh từ `?branch=` */
  branchNo?: string | null;
}

/** Ngân hàng trong danh mục `/api/v2/banks-management` (chỉ các trường form cần) */
export interface EmployeeBankOptionDto {
  id: string;
  code: string;
  shortName: string;
  name: string;
  logoUrl?: string | null;
}
