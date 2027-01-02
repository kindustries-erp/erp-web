import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import {
  V2MultiSelect,
  type V2MultiSelectOption,
} from "@/v2/shared/components/molecules/v2-multi-select";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { ROLE_TEMPLATES } from "../../../domain/data/roleTemplates.data";

export interface RoleTemplatePickerProps {
  /** `null`: không dùng mẫu */
  templateKey: string | null;
  onTemplateChange: (key: string | null) => void;
  branchOptions: V2MultiSelectOption[];
  /** Trống: toàn công ty, trừ mẫu bắt buộc chọn chi nhánh */
  branchIds: string[];
  branchRequired?: boolean;
  /** Vừa bấm lưu mà chưa chọn chi nhánh */
  branchError?: boolean;
  onBranchChange: (ids: string[]) => void;
  disabled?: boolean;
}

/** Chọn vai trò mẫu và chi nhánh để điền sẵn ma trận khi thêm vai trò. */
export const RoleTemplatePicker: React.FC<RoleTemplatePickerProps> = ({
  templateKey,
  onTemplateChange,
  branchOptions,
  branchIds,
  onBranchChange,
  branchRequired = false,
  branchError = false,
  disabled = false,
}) => {
  const { t } = useV2Translation();
  const label = (key: string) => t(`v2.rbacRoles.template.${key}`);
  const options = ROLE_TEMPLATES.map((template) => ({
    value: template.key,
    label: t(`v2.rbacRoles.templates.${template.key}.name`),
    description: t(`v2.rbacRoles.templates.${template.key}.description`),
    group: t(`v2.rbacRoles.templateGroups.${template.group}`),
  }));

  const missing = branchRequired && !branchIds.length;

  return (
    <DrawerSection title={label("title")}>
      <div className="flex flex-col gap-4" data-testid="role-template-picker">
        <div className="flex flex-col gap-1.5">
          <V2Text variant="body-sm" weight="medium">
            {label("role")}
          </V2Text>
          <V2Combobox
            aria-label={label("role")}
            options={options}
            value={templateKey}
            onValueChange={onTemplateChange}
            placeholder={label("none")}
            clearable
            disabled={disabled}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <V2Text variant="body-sm" weight="medium">
            {label("branch")}
            {branchRequired && " *"}
          </V2Text>
          <V2MultiSelect
            aria-label={label("branch")}
            options={branchOptions}
            value={branchIds}
            onValueChange={onBranchChange}
            placeholder={label(branchRequired ? "pickBranch" : "wholeCompany")}
            searchable={false}
            clearable
            disabled={disabled}
          />
          <V2Text
            variant="helper"
            as="p"
            color={missing && branchError ? "destructive" : undefined}
          >
            {label(
              branchIds.length
                ? "branchHint"
                : missing
                  ? "branchRequired"
                  : "wholeCompanyHint",
            )}
          </V2Text>
        </div>
      </div>
    </DrawerSection>
  );
};
RoleTemplatePicker.displayName = "RoleTemplatePicker";
