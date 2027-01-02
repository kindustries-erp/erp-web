import { monthLabel } from "@/v2/core/attendance";
import { V2DrawerInfoGrid } from "@/v2/shared/components/molecules/v2-drawer-info-grid";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { payMoney, payPercent } from "../../../domain/payroll.rules";
import type {
  PayrollBranch,
  PayrollProfile,
} from "../../../domain/payroll.types";
import { usePayrollText } from "../../../hooks/usePayrollText";

export interface ProfileViewProps {
  profile: PayrollProfile | null;
  branches: PayrollBranch[];
}

/** Hồ sơ lương đang áp dụng, cho người chỉ có quyền xem. */
export function ProfileView({ profile, branches }: ProfileViewProps) {
  const p = usePayrollText();
  const branchName = (id: string) =>
    branches.find((b) => b.id === id)?.name ?? p("profile.otherBranch");
  const how = (taxable: boolean, byWorkDays: boolean) =>
    [taxable && p("profile.taxable"), byWorkDays && p("profile.byWorkDays")]
      .filter(Boolean)
      .join(", ");
  const rows = profile
    ? [
        ["effectiveFrom", monthLabel(profile.effectiveFrom)],
        ["payBranch", branchName(profile.branchId)],
        ["baseSalary", payMoney(profile.baseSalary)],
        [
          "insuranceSalary",
          profile.insured ? payMoney(profile.insuranceSalary) : "—",
        ],
        ["taxMethod", p(`tax.${profile.taxMethod}`)],
        ["dependents", String(profile.dependents)],
        ["note", profile.note ?? "—"],
      ].map(([key, value]) => ({ key, label: p(`fields.${key}`), value }))
    : [
        {
          key: "none",
          label: p("fields.status"),
          value: p("profile.none"),
        },
      ];
  return (
    <>
      <DrawerSection title={p("profile.terms")}>
        <V2DrawerInfoGrid rows={rows} />
      </DrawerSection>
      {profile && profile.allowances.length > 0 && (
        <DrawerSection title={p("profile.allowances")}>
          <V2DrawerInfoGrid
            rows={profile.allowances.map((a) => ({
              key: a.name,
              label: [a.name, how(a.taxable, a.byWorkDays)]
                .filter(Boolean)
                .join(" · "),
              value: payMoney(a.amount),
            }))}
          />
        </DrawerSection>
      )}
      {profile && profile.costSplits.length > 0 && (
        <DrawerSection title={p("profile.splits")}>
          <V2DrawerInfoGrid
            rows={profile.costSplits.map((s) => ({
              key: s.branchId,
              label: branchName(s.branchId),
              value: payPercent(s.percent),
            }))}
          />
        </DrawerSection>
      )}
    </>
  );
}
