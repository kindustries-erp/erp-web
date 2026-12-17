import {
  DrawerField,
  DrawerSection,
  V2Combobox,
  V2TextField as TextInput,
} from "@/v2/shared/components";
import {
  toBankAccountName,
  type EmployeeFormError,
} from "../../../domain/rules/employeeRules";
import type { EmployeeFormProps } from "./EmployeeForm.type";
import { fieldError } from "./EmployeeForm.helpers";
import { EmployeeBankView } from "./EmployeeBankView";

/**
 * Tài khoản ngân hàng nhận lương (mỗi người một tài khoản). Chủ tài khoản tự gợi ý từ họ tên
 * (viết HOA, không dấu) khi nhập số tài khoản mà ô chủ tài khoản còn trống.
 */
export function EmployeeBankSection(props: EmployeeFormProps) {
  const { form, viewing, t, setField, error } = props;
  if (viewing) {
    return (
      <EmployeeBankView
        form={form}
        bankOptions={props.bankOptions}
        bankFallbackOption={props.bankFallbackOption}
        t={t}
      />
    );
  }
  const err = (key: EmployeeFormError) => fieldError(t, error, key);
  const options = props.bankOptions ?? [];
  const fallback = props.bankFallbackOption;
  const allOptions =
    fallback && !options.some((o) => o.value === fallback.value)
      ? [...options, fallback]
      : options;
  const suggestedName = toBankAccountName(form.fullName);
  return (
    <DrawerSection
      title={t("v2.employees.form.bankSection", "Tài khoản ngân hàng")}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <DrawerField
          label={t("v2.employees.form.bank", "Ngân hàng")}
          error={err("bankRequired")}
        >
          <V2Combobox
            clearable
            aria-label={t("v2.employees.form.bank", "Ngân hàng")}
            value={form.bankId || null}
            placeholder={t("v2.employees.form.noBank", "Chọn ngân hàng")}
            onValueChange={(v) => setField("bankId", v ?? "")}
            options={allOptions}
          />
        </DrawerField>
        <DrawerField
          label={t("v2.employees.form.bankAccountNumber", "Số tài khoản")}
          error={err("bankAccountRequired") || err("invalidBankAccount")}
        >
          <TextInput
            viewing={false}
            value={form.bankAccountNumber}
            onChange={(v) => {
              setField("bankAccountNumber", v);
              if (v && !form.bankAccountName && suggestedName) {
                setField("bankAccountName", suggestedName);
              }
            }}
          />
        </DrawerField>
        <DrawerField
          label={t("v2.employees.form.bankAccountName", "Chủ tài khoản")}
        >
          <TextInput
            viewing={false}
            value={form.bankAccountName}
            placeholder={suggestedName || undefined}
            onChange={(v) => setField("bankAccountName", v.toUpperCase())}
          />
        </DrawerField>
        <DrawerField
          label={t("v2.employees.form.bankBranch", "Chi nhánh ngân hàng")}
        >
          <TextInput
            viewing={false}
            value={form.bankBranch}
            onChange={(v) => setField("bankBranch", v)}
          />
        </DrawerField>
      </div>
    </DrawerSection>
  );
}
