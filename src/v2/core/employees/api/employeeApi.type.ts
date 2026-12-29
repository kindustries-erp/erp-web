import type {
  V2FetchOptionsParams,
  V2FetchOptionsResult,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import type { EmployeeFormValue, EmployeeRecord } from "../domain/employee";
import type {
  EmployeeBankOptionDto,
  EmployeeBranchOptionDto,
  EmployeeCatalogDto,
  EmployeeListResultDto,
} from "./dtos/employee.dto";
import type {
  EmployeeImportOverrides,
  EmployeeImportPreviewDto,
} from "./dtos/employeeImport.dto";

/** Hợp đồng API của họ employees. Xóa là xóa mềm; liên kết tài khoản nằm ở users-management. */
export interface EmployeeApi {
  /** `branchId`: chỉ nhân viên làm ở chi nhánh đó (trang nhân sự của đơn vị con) */
  list: (
    query: V2TableQuery,
    scope?: { branchId?: string },
  ) => Promise<EmployeeListResultDto>;
  options: (params: V2FetchOptionsParams) => Promise<V2FetchOptionsResult>;
  get: (id: string) => Promise<EmployeeRecord>;
  /** CCCD đầy đủ (cần quyền cập nhật), dùng khi mở form sửa */
  getNationalId: (id: string) => Promise<string>;
  /** Danh mục cố định: phòng ban, hình thức làm việc */
  catalog: () => Promise<EmployeeCatalogDto>;
  create: (form: EmployeeFormValue) => Promise<EmployeeRecord>;
  update: (id: string, form: EmployeeFormValue) => Promise<EmployeeRecord>;
  setStatus: (
    id: string,
    status: "ACTIVE" | "INACTIVE",
  ) => Promise<EmployeeRecord>;
  remove: (id: string) => Promise<EmployeeRecord>;
  listBranches: () => Promise<EmployeeBranchOptionDto[]>;
  /** Ngân hàng đang hoạt động (danh mục banks-management) */
  listBanks: () => Promise<EmployeeBankOptionDto[]>;
  /** Kiểm tra file import (kèm bản sửa nếu có), không ghi (`dryRun=true`) */
  importPreview: (
    file: File,
    overrides?: EmployeeImportOverrides,
  ) => Promise<EmployeeImportPreviewDto>;
  /** Ghi dữ liệu từ file + bản sửa; còn lỗi thì API trả 400 và không ghi gì */
  importCommit: (
    file: File,
    overrides?: EmployeeImportOverrides,
  ) => Promise<EmployeeImportPreviewDto>;
  /** File mẫu import (.xlsx) */
  downloadImportTemplate: () => Promise<Blob>;
}
