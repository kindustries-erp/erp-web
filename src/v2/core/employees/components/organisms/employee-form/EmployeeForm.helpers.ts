import type { EmployeeChoice } from "./EmployeeForm.type";
import { formatVnDate, vnDateToIso } from "../../../domain/rules/employeeDates";
import type { EmployeeFormError } from "../../../domain/rules/employeeRules";

type Translate = (key: string, fallback?: string) => string;

const errorKeys: Record<string, [string, string]> = {
  requiredFullName: [
    "v2.employees.form.requiredFullName",
    "Họ tên là bắt buộc",
  ],
  invalidEmail: ["v2.employees.form.invalidEmail", "Email không hợp lệ"],
  invalidNationalId: [
    "v2.employees.form.invalidNationalId",
    "CCCD gồm 12 số (hoặc CMND 9 số)",
  ],
  futureBirthDate: [
    "v2.employees.form.futureBirthDate",
    "Ngày sinh không được ở tương lai",
  ],
  leaveBeforeStart: [
    "v2.employees.form.leaveBeforeStart",
    "Ngày nghỉ việc phải sau ngày vào làm",
  ],
  bankRequired: [
    "v2.employees.form.bankRequired",
    "Có số tài khoản thì phải chọn ngân hàng",
  ],
  bankAccountRequired: [
    "v2.employees.form.bankAccountRequired",
    "Đã chọn ngân hàng thì phải nhập số tài khoản",
  ],
  invalidBankAccount: [
    "v2.employees.form.invalidBankAccount",
    "Số tài khoản gồm 4–30 chữ hoặc số",
  ],
};

/** Hiển thị `yyyy-MM-dd` ở chế độ xem, theo định dạng dd/MM/yyyy */
export const viewDate = (value: string) =>
  value ? formatVnDate(vnDateToIso(value)) : "";

/** Thông báo lỗi của đúng trường (rỗng nếu lỗi hiện tại thuộc trường khác) */
export const fieldError = (
  t: Translate,
  error: EmployeeFormError | null,
  key: EmployeeFormError,
): string => (error === key ? t(...errorKeys[key]) : "");

/** Gộp danh sách chọn với chi nhánh hiện tại của nhân viên (không mất nhãn khi danh sách chưa tải xong) */
export const mergeBranchChoices = (
  options: EmployeeChoice[],
  fallback: EmployeeChoice[] = [],
): EmployeeChoice[] => [
  ...options,
  ...fallback.filter((f) => !options.some((o) => o.value === f.value)),
];

/** Nhãn các chi nhánh đã chọn, nối bằng ", " */
export const branchLabels = (
  ids: string[],
  options: EmployeeChoice[],
  fallback: EmployeeChoice[] = [],
): string => {
  const all = mergeBranchChoices(options, fallback);
  return ids
    .map((id) => all.find((o) => o.value === id)?.label)
    .filter(Boolean)
    .join(", ");
};

/**
 * Danh sách chọn theo danh mục, thêm giá trị hiện tại nếu chưa có: khi danh mục chưa tải thì dùng nhãn
 * của bản ghi; khi đã tải mà vẫn không có (dữ liệu cũ ngoài danh mục) thì đánh dấu `legacySuffix`.
 */
export const withCurrentChoice = (
  options: EmployeeChoice[],
  value: string,
  currentLabel: string | null | undefined,
  legacySuffix: string,
): EmployeeChoice[] => {
  if (!value || options.some((o) => o.value === value)) return options;
  const label = currentLabel || value;
  return [
    ...options,
    { value, label: options.length ? `${label} ${legacySuffix}` : label },
  ];
};

/** Nhãn của mã trong danh mục; không có thì dùng nhãn bản ghi, cuối cùng là chính mã */
export const choiceLabel = (
  options: EmployeeChoice[],
  value: string,
  currentLabel?: string | null,
): string =>
  options.find((o) => o.value === value)?.label || currentLabel || value;
