import { isSameBranchIds } from "@/v2/shared/utils/branchIds";
import type { EmployeeFormValue, EmployeeRecord } from "../employee";
import { isoToVnDate, todayVnDate } from "./employeeDates";

export type EmployeeFormError =
  | "requiredFullName"
  | "invalidEmail"
  | "invalidNationalId"
  | "futureBirthDate"
  | "leaveBeforeStart"
  | "bankRequired"
  | "bankAccountRequired"
  | "invalidBankAccount";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Số tài khoản 4–30 chữ/số sau khi bỏ khoảng trắng, dấu chấm, gạch ngang (khớp backend) */
const BANK_ACCOUNT_PATTERN = /^[0-9A-Za-z]{4,30}$/;
export const normalizeBankAccountNumber = (value: string): string =>
  value.replace(/[\s.-]/g, "");

/** Tên chủ tài khoản gợi ý từ họ tên: viết HOA, không dấu (như ngân hàng hiển thị) */
export const toBankAccountName = (fullName: string): string =>
  fullName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toUpperCase()
    .replace(/\s+/g, " ")
    .trim();

/** CCCD 12 số hoặc CMND 9 số, khớp backend */
const NATIONAL_ID_PATTERN = /^(\d{9}|\d{12})$/;

export const isEmployeeInactive = (status: string): boolean =>
  status === "INACTIVE";

/** Trả về lỗi đầu tiên của form, hoặc null nếu hợp lệ. `today` dạng `yyyy-MM-dd` (giờ VN). */
export const validateEmployeeForm = (
  form: EmployeeFormValue,
  today: string = todayVnDate(),
): EmployeeFormError | null => {
  if (!form.fullName.trim()) return "requiredFullName";
  const email = form.email.trim();
  if (email && !EMAIL_PATTERN.test(email)) return "invalidEmail";
  const nationalId = form.nationalId.trim();
  if (nationalId && !NATIONAL_ID_PATTERN.test(nationalId)) {
    return "invalidNationalId";
  }
  if (form.birthDate && form.birthDate > today) return "futureBirthDate";
  if (form.startDate && form.leaveDate && form.leaveDate < form.startDate) {
    return "leaveBeforeStart";
  }
  const accountNumber = normalizeBankAccountNumber(form.bankAccountNumber);
  if (accountNumber && !BANK_ACCOUNT_PATTERN.test(accountNumber)) {
    return "invalidBankAccount";
  }
  if (accountNumber && !form.bankId) return "bankRequired";
  if (form.bankId && !accountNumber) return "bankAccountRequired";
  return null;
};

/** So form với giá trị ban đầu; danh sách chi nhánh so không phụ thuộc thứ tự */
export const isEmployeeFormDirty = (
  form: EmployeeFormValue,
  initial: EmployeeFormValue,
): boolean => {
  const { branchIds, ...rest } = form;
  const { branchIds: initialBranchIds, ...initialRest } = initial;
  return (
    JSON.stringify(rest) !== JSON.stringify(initialRest) ||
    !isSameBranchIds(branchIds, initialBranchIds)
  );
};

/** Nhân viên còn liên kết tài khoản thì không xóa được (backend cũng chặn) */
export const canDeleteEmployee = (row: EmployeeRecord): boolean =>
  !row.linkedUser;

/** Chuyển bản ghi API sang giá trị form; CCCD đầy đủ truyền riêng vì bản ghi chỉ có bản che */
export const toEmployeeForm = (
  data: EmployeeRecord,
  nationalId = "",
): EmployeeFormValue => ({
  employeeCode: data.employeeCode ?? "",
  fullName: data.fullName ?? "",
  email: data.email ?? "",
  phone: data.phone ?? "",
  status: data.status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
  address: data.address ?? "",
  notes: data.notes ?? "",
  birthDate: isoToVnDate(data.birthDate),
  startDate: isoToVnDate(data.startDate),
  leaveDate: isoToVnDate(data.leaveDate),
  jobTitle: data.jobTitle ?? "",
  department: data.department ?? "",
  employmentType: data.employmentType ?? "",
  branchIds: data.branchIds ?? [],
  bankId: data.bankId ?? "",
  bankAccountNumber: data.bankAccountNumber ?? "",
  bankAccountName: data.bankAccountName ?? "",
  bankBranch: data.bankBranch ?? "",
  nationalId,
});
