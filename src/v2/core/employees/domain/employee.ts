export type EmployeeStatus = "ACTIVE" | "INACTIVE";

/** Chi nhánh rút gọn kèm trong bản ghi nhân viên */
export interface EmployeeBranch {
  id: string;
  code: string;
  name: string;
}

/** Ngân hàng rút gọn kèm tài khoản nhận lương */
export interface EmployeeBank {
  id: string;
  code: string;
  shortName: string;
  name: string;
  bin: string;
  logoUrl?: string | null;
}

/** Tài khoản đăng nhập đang liên kết với nhân viên (chỉ đọc, liên kết đi qua users-management) */
export interface EmployeeLinkedUser {
  id: string;
  email: string;
}

/**
 * Bản ghi nhân viên như `/api/v2/employees` trả về.
 * CCCD chỉ có bản che (`nationalIdMasked`); bản đầy đủ lấy qua endpoint riêng khi sửa.
 * Các ngày là ISO UTC; ngày thuần (sinh, vào làm, nghỉ việc) hiển thị theo giờ VN.
 */
export interface EmployeeRecord {
  id: string;
  extraData: Record<string, unknown>;
  employeeCode: string;
  fullName: string;
  email?: string | null;
  phone?: string | null;
  status: EmployeeStatus | string;
  address?: string | null;
  notes?: string | null;
  birthDate?: string | null;
  startDate?: string | null;
  leaveDate?: string | null;
  jobTitle?: string | null;
  /** Mã phòng ban (danh mục cố định của API) */
  department?: string | null;
  /** Tên phòng ban; mã cũ ngoài danh mục giữ nguyên */
  departmentLabel?: string | null;
  /** Mã hình thức làm việc: APPRENTICE / PROBATION / OFFICIAL */
  employmentType?: string | null;
  employmentTypeLabel?: string | null;
  /** Các chi nhánh làm việc (một người làm được nhiều nơi) */
  branchIds?: string[];
  /** Chi nhánh (chưa xóa) theo thứ tự `branchIds` */
  branches?: EmployeeBranch[];
  nationalIdMasked?: string | null;
  /** Tài khoản nhận lương (mỗi người một tài khoản) */
  bankId?: string | null;
  bank?: EmployeeBank | null;
  bankAccountNumber?: string | null;
  bankAccountName?: string | null;
  bankBranch?: string | null;
  linkedUser?: EmployeeLinkedUser | null;
  createdAt: string;
  updatedAt: string;
}

/** Giá trị form: chuỗi (trừ `branchIds`), ngày dạng `yyyy-MM-dd` (giờ VN), rỗng nghĩa là chưa nhập */
export interface EmployeeFormValue {
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string;
  status: EmployeeStatus;
  address: string;
  notes: string;
  birthDate: string;
  startDate: string;
  leaveDate: string;
  jobTitle: string;
  department: string;
  employmentType: string;
  branchIds: string[];
  nationalId: string;
  bankId: string;
  bankAccountNumber: string;
  bankAccountName: string;
  bankBranch: string;
}

export const emptyEmployeeForm = (): EmployeeFormValue => ({
  employeeCode: "",
  fullName: "",
  email: "",
  phone: "",
  status: "ACTIVE",
  address: "",
  notes: "",
  birthDate: "",
  startDate: "",
  leaveDate: "",
  jobTitle: "",
  department: "",
  employmentType: "",
  branchIds: [],
  nationalId: "",
  bankId: "",
  bankAccountNumber: "",
  bankAccountName: "",
  bankBranch: "",
});
