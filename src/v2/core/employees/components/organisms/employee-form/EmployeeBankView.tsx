import {
  DrawerSection,
  V2DrawerRowList,
  type DrawerRowConfig,
} from "@/v2/shared/components";
import type { EmployeeFormProps } from "./EmployeeForm.type";

/** Chế độ xem tài khoản nhận lương: nhãn - giá trị, không render ô nhập */
export function EmployeeBankView({
  form,
  bankOptions = [],
  bankFallbackOption,
  t,
}: Pick<
  EmployeeFormProps,
  "form" | "bankOptions" | "bankFallbackOption" | "t"
>) {
  const bank =
    bankOptions.find((o) => o.value === form.bankId) ??
    (bankFallbackOption?.value === form.bankId
      ? bankFallbackOption
      : undefined);
  const rows: DrawerRowConfig[] = [
    {
      key: "bank",
      label: t("v2.employees.form.bank", "Ngân hàng"),
      value: bank
        ? `${bank.label}${bank.description ? ` (${bank.description})` : ""}`
        : "—",
    },
    {
      key: "bankAccountNumber",
      label: t("v2.employees.form.bankAccountNumber", "Số tài khoản"),
      value: form.bankAccountNumber || "—",
    },
    {
      key: "bankAccountName",
      label: t("v2.employees.form.bankAccountName", "Chủ tài khoản"),
      value: form.bankAccountName || "—",
    },
    {
      key: "bankBranch",
      label: t("v2.employees.form.bankBranch", "Chi nhánh ngân hàng"),
      value: form.bankBranch || "—",
    },
  ];
  return (
    <DrawerSection
      title={t("v2.employees.form.bankSection", "Tài khoản ngân hàng")}
    >
      <V2DrawerRowList rows={rows} />
    </DrawerSection>
  );
}
