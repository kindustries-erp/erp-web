import type { V2ComboboxOption } from "@/v2/shared/components";
import type { EmployeeFormValue } from "../../../domain/employee";
import type { EmployeeFormError } from "../../../domain/rules/employeeRules";

export interface EmployeeChoice {
  value: string;
  label: string;
}

export interface EmployeeFormProps {
  form: EmployeeFormValue;
  viewing: boolean;
  creating: boolean;
  error: EmployeeFormError | null;
  branchOptions: EmployeeChoice[];
  branchLoading: boolean;
  /** Chi nhánh hiện tại của nhân viên, dùng khi chưa có (hoặc đã ẩn) trong danh sách chọn */
  branchFallbackOptions?: EmployeeChoice[];
  /** Phòng ban, hình thức làm việc theo danh mục cố định của API */
  departmentOptions?: EmployeeChoice[];
  employmentTypeOptions?: EmployeeChoice[];
  /** Nhãn hiện tại trên bản ghi, dùng khi danh mục chưa tải xong hoặc là dữ liệu cũ */
  departmentLabel?: string | null;
  employmentTypeLabel?: string | null;
  /** Ngân hàng cho ô chọn tài khoản nhận lương (logo + mã · tên viết tắt) */
  bankOptions?: V2ComboboxOption[];
  /** Ngân hàng hiện tại của nhân viên, dùng khi danh sách chưa tải xong */
  bankFallbackOption?: V2ComboboxOption;
  /** CCCD đầy đủ chỉ nạp được khi có quyền sửa; ngược lại hiển thị bản che */
  nationalIdMasked?: string | null;
  linkedUserEmail?: string;
  t: (key: string, fallback?: string) => string;
  setField: <K extends keyof EmployeeFormValue>(
    key: K,
    value: EmployeeFormValue[K],
  ) => void;
}
