import { V2DrawerInfoGrid } from "@/v2/shared/components/molecules/v2-drawer-info-grid";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { payMoney, payPercent } from "../../../domain/payroll.rules";
import type { StatutoryRules } from "../../../domain/payroll.types";
import { usePayrollText } from "../../../hooks/usePayrollText";
import { EMPLOYEE, EMPLOYER, LIMITS, OVERTIME, TAXES } from "./setting.config";

/** Một bộ mức pháp định, cho người chỉ có quyền xem. */
export function SettingView({ rules }: { rules: StatutoryRules }) {
  const p = usePayrollText();
  const grid = <K extends string>(
    keys: readonly K[],
    values: Record<K, number>,
    format: (value: number) => string,
  ) =>
    keys.map((key) => ({
      key,
      label: p(`settings.${key}`),
      value: format(values[key]),
    }));
  const brackets = rules.brackets.map((b, index) => ({
    key: `bracket-${index}`,
    label: `${p("settings.bracket", { index: index + 1 })}: ${payPercent(b.rate)}`,
    value:
      b.upTo === null
        ? p("settings.noLimit")
        : `${p("settings.upTo")} ${payMoney(b.upTo)}`,
  }));
  const sections = [
    { key: "employee", rows: grid(EMPLOYEE, rules.employee, payPercent) },
    { key: "employer", rows: grid(EMPLOYER, rules.employer, payPercent) },
    { key: "limits", rows: grid(LIMITS, rules, payMoney) },
    {
      key: "taxes",
      rows: [
        ...grid(TAXES, rules, payMoney),
        {
          key: "flatTaxRate",
          label: p("settings.flatTaxRate"),
          value: payPercent(rules.flatTaxRate),
        },
      ],
    },
    { key: "brackets", rows: brackets },
    {
      key: "overtime",
      rows: [
        ...grid(OVERTIME, rules.overtimeRates, payPercent),
        {
          key: "exemption",
          label: p("settings.overtimeExemption"),
          value: p(`settings.exemption.${rules.overtimeExemption}`),
        },
      ],
    },
  ];
  return (
    <>
      {sections.map(({ key, rows }) => (
        <DrawerSection key={key} title={p(`settings.${key}`)}>
          <V2DrawerInfoGrid rows={rows} />
        </DrawerSection>
      ))}
    </>
  );
}
