import { V2Text } from "@/v2/shared/components/atoms";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { V2DrawerFieldGrid } from "@/v2/shared/components/molecules/v2-drawer-field-grid";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { bracketsOk } from "../../../domain/payroll.rules";
import type {
  OvertimeExemption,
  StatutoryRules,
} from "../../../domain/payroll.types";
import { usePayrollText } from "../../../hooks/usePayrollText";
import { BracketEditor } from "./BracketEditor";
import { RuleNumberFields } from "./RuleNumberFields";
import {
  EMPLOYEE,
  EMPLOYER,
  EXEMPTIONS,
  FLAT_RATE,
  LIMITS,
  OVERTIME,
  PERCENT_DECIMALS,
  TAXES,
} from "./setting.config";

export interface SettingFieldsProps {
  rules: StatutoryRules;
  onChange: (patch: Partial<StatutoryRules>) => void;
}

/** Form của một bộ mức: bảo hiểm, trần sàn, thuế, tăng ca. */
export function SettingFields({ rules, onChange }: SettingFieldsProps) {
  const p = usePayrollText();
  return (
    <>
      <DrawerSection title={p("settings.employee")}>
        <RuleNumberFields
          keys={EMPLOYEE}
          values={rules.employee}
          decimals={PERCENT_DECIMALS}
          onChange={(key, v) =>
            onChange({ employee: { ...rules.employee, [key]: v } })
          }
        />
      </DrawerSection>
      <DrawerSection title={p("settings.employer")}>
        <RuleNumberFields
          keys={EMPLOYER}
          values={rules.employer}
          decimals={PERCENT_DECIMALS}
          onChange={(key, v) =>
            onChange({ employer: { ...rules.employer, [key]: v } })
          }
        />
      </DrawerSection>
      <DrawerSection title={p("settings.limits")}>
        <RuleNumberFields
          keys={LIMITS}
          values={rules}
          onChange={(key, v) => onChange({ [key]: v })}
        />
      </DrawerSection>
      <DrawerSection title={p("settings.taxes")}>
        <RuleNumberFields
          keys={TAXES}
          values={rules}
          onChange={(key, v) => onChange({ [key]: v })}
        />
        <div className="mt-3">
          <RuleNumberFields
            keys={FLAT_RATE}
            values={rules}
            decimals={PERCENT_DECIMALS}
            onChange={(key, v) => onChange({ [key]: v })}
          />
        </div>
        <V2Text as="h4" variant="body-sm" className="mb-2 mt-4 font-medium">
          {p("settings.brackets")}
        </V2Text>
        <BracketEditor
          rows={rules.brackets}
          error={!bracketsOk(rules.brackets)}
          onChange={(brackets) => onChange({ brackets })}
        />
      </DrawerSection>
      <DrawerSection title={p("settings.overtime")}>
        <RuleNumberFields
          keys={OVERTIME}
          values={rules.overtimeRates}
          decimals={PERCENT_DECIMALS}
          onChange={(key, v) =>
            onChange({ overtimeRates: { ...rules.overtimeRates, [key]: v } })
          }
        />
        <div className="mt-3">
          <V2DrawerFieldGrid
            columns={1}
            fields={[
              {
                key: "exemption",
                label: p("settings.overtimeExemption"),
                render: () => (
                  <V2Combobox
                    aria-label={p("settings.overtimeExemption")}
                    searchable={false}
                    options={EXEMPTIONS.map((value) => ({
                      value,
                      label: p(`settings.exemption.${value}`),
                    }))}
                    value={rules.overtimeExemption}
                    onValueChange={(v) =>
                      v &&
                      onChange({ overtimeExemption: v as OvertimeExemption })
                    }
                  />
                ),
              },
            ]}
          />
        </div>
      </DrawerSection>
    </>
  );
}
