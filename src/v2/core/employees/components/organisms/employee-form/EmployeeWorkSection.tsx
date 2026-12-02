import {
  DrawerField,
  DrawerSection,
  V2Combobox,
  V2DatePicker,
  V2MultiCombobox,
  V2TextField as TextInput,
} from "@/v2/shared/components";
import type { EmployeeFormProps } from "./EmployeeForm.type";
import {
  fieldError,
  mergeBranchChoices,
  withCurrentChoice,
} from "./EmployeeForm.helpers";
import { EmployeeWorkView } from "./EmployeeWorkView";

/** Khối công việc: view mode render thông tin, edit/create render ô nhập */
export function EmployeeWorkSection(props: EmployeeFormProps) {
  const { form, viewing, t, setField, error } = props;
  if (viewing) return <EmployeeWorkView {...props} />;
  const legacy = t("v2.employees.form.legacyValue", "(cũ)");
  return (
    <DrawerSection title={t("v2.employees.form.work", "Công việc")}>
      <div className="grid gap-3 sm:grid-cols-2">
        <DrawerField label={t("v2.employees.columns.jobTitle", "Chức danh")}>
          <TextInput
            viewing={false}
            value={form.jobTitle}
            onChange={(v) => setField("jobTitle", v)}
          />
        </DrawerField>
        <DrawerField label={t("v2.employees.columns.department", "Phòng ban")}>
          <V2Combobox
            clearable
            aria-label={t("v2.employees.columns.department", "Phòng ban")}
            value={form.department || null}
            placeholder={t(
              "v2.employees.form.pickDepartment",
              "Chọn phòng ban",
            )}
            onValueChange={(v) => setField("department", v ?? "")}
            options={withCurrentChoice(
              props.departmentOptions ?? [],
              form.department,
              props.departmentLabel,
              legacy,
            )}
          />
        </DrawerField>
        <DrawerField
          label={t("v2.employees.columns.employmentType", "Hình thức")}
        >
          <V2Combobox
            clearable
            searchable={false}
            aria-label={t("v2.employees.columns.employmentType", "Hình thức")}
            value={form.employmentType || null}
            placeholder={t(
              "v2.employees.form.pickEmploymentType",
              "Học việc / Thử việc / Chính thức",
            )}
            onValueChange={(v) => setField("employmentType", v ?? "")}
            options={withCurrentChoice(
              props.employmentTypeOptions ?? [],
              form.employmentType,
              props.employmentTypeLabel,
              legacy,
            )}
          />
        </DrawerField>
        <DrawerField label={t("v2.employees.columns.branch", "Chi nhánh")}>
          <V2MultiCombobox
            clearable
            aria-label={t("v2.employees.columns.branch", "Chi nhánh")}
            value={form.branchIds}
            placeholder={t(
              "v2.employees.form.noBranch",
              "Chưa chọn (có thể chọn nhiều nơi)",
            )}
            onValueChange={(ids) => setField("branchIds", ids)}
            options={mergeBranchChoices(
              props.branchOptions,
              props.branchFallbackOptions,
            )}
          />
        </DrawerField>
        <DrawerField label={t("v2.employees.columns.status", "Trạng thái")}>
          <V2Combobox
            searchable={false}
            clearable={false}
            value={form.status}
            onValueChange={(v) =>
              setField("status", v === "INACTIVE" ? "INACTIVE" : "ACTIVE")
            }
            options={[
              {
                value: "ACTIVE",
                label: t("v2.employees.status.active", "Đang làm"),
              },
              {
                value: "INACTIVE",
                label: t("v2.employees.status.inactive", "Nghỉ việc"),
              },
            ]}
          />
        </DrawerField>
        <DrawerField
          label={t("v2.employees.columns.startDate", "Ngày vào làm")}
        >
          <V2DatePicker
            value={form.startDate || null}
            onValueChange={(v) => setField("startDate", v ?? "")}
          />
        </DrawerField>
        <DrawerField
          label={t("v2.employees.columns.leaveDate", "Ngày nghỉ việc")}
          error={fieldError(t, error, "leaveBeforeStart")}
        >
          <V2DatePicker
            value={form.leaveDate || null}
            onValueChange={(v) => setField("leaveDate", v ?? "")}
          />
        </DrawerField>
        <DrawerField
          label={t("v2.employees.columns.notes", "Ghi chú")}
          className="sm:col-span-2"
        >
          <TextInput
            viewing={false}
            value={form.notes}
            onChange={(v) => setField("notes", v)}
          />
        </DrawerField>
      </div>
    </DrawerSection>
  );
}
