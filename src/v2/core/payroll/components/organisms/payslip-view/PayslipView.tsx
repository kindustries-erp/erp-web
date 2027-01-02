import { formatDays } from "@/v2/core/attendance";
import {
  V2AlertBanner,
  V2AlertBannerTone,
} from "@/v2/shared/components/molecules/v2-alert-banner";
import { V2DrawerInfoGrid } from "@/v2/shared/components/molecules/v2-drawer-info-grid";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { V2DrawerLinesTable } from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import {
  DEDUCTION_KINDS,
  INCOME_KINDS,
  payMoney,
} from "../../../domain/payroll.rules";
import type { PayItemKind } from "../../../domain/payroll.types";
import type { PayslipLine } from "../../../domain/settlement.types";
import { usePayrollText } from "../../../hooks/usePayrollText";

interface MoneyRow {
  label: string;
  amount: number;
}

function MoneyTable({
  title,
  rows,
  total,
}: {
  title: string;
  rows: MoneyRow[];
  total: MoneyRow;
}) {
  const p = usePayrollText();
  return (
    <V2DrawerLinesTable<MoneyRow>
      ariaLabel={title}
      columns={[
        { id: "label", header: p("slip.line"), grow: true, wrap: true },
        {
          id: "amount",
          header: p("fields.amount"),
          width: 150,
          align: "right",
        },
      ]}
      rows={rows}
      getRowKey={(row) => row.label}
      renderCell={(column, row) =>
        column.id === "label" ? row.label : payMoney(row.amount)
      }
      footerLabel={total.label}
      footerCells={{ amount: payMoney(total.amount) }}
    />
  );
}

/** Phiếu lương một người: công, từng khoản cộng, từng khoản trừ; người quản lý lương thấy thêm phần công ty trả. */
export function PayslipView({ line }: { line: PayslipLine }) {
  const p = usePayrollText();
  const { result: r, attendance, terms, costs } = line;
  const warnings = r.warnings ?? [];
  const f = (key: string) => p(`fields.${key}`);
  const row = (key: string, amount: number): MoneyRow => ({
    label: f(key),
    amount,
  });
  const itemRows = (kinds: readonly PayItemKind[]): MoneyRow[] =>
    line.items
      .filter((i) => kinds.includes(i.kind))
      .map((i) => ({
        label: [p(`items.${i.kind}`), i.note].filter(Boolean).join(": "),
        amount: i.amount,
      }));

  return (
    <>
      {warnings.length > 0 && (
        <V2AlertBanner tone={V2AlertBannerTone.WARNING} className="mb-3">
          {warnings.map((w) => p(`warnings.${w}`)).join(". ")}
        </V2AlertBanner>
      )}
      <DrawerSection title={p("slip.terms")}>
        <V2DrawerInfoGrid
          rows={[
            ["baseSalary", payMoney(terms.baseSalary)],
            ["work", formatDays(attendance.work)],
            ["unpaid", formatDays(attendance.unpaid)],
            ["overtimeHours", formatDays(attendance.overtimeTotal)],
            ["insuranceBase", payMoney(r.insurance.base)],
            ["dependents", String(terms.dependents)],
            ["taxMethod", p(`tax.${terms.taxMethod}`)],
            ["taxable", payMoney(r.taxable)],
          ].map(([key, value]) => ({ key, label: f(key), value }))}
        />
      </DrawerSection>
      <DrawerSection title={p("slip.income")}>
        <MoneyTable
          title={p("slip.income")}
          rows={[
            row("salary", r.salary),
            row("overtimePay", r.overtimePay),
            row("allowanceTotal", r.allowanceTotal),
            ...itemRows(INCOME_KINDS),
          ]}
          total={row("gross", r.gross)}
        />
      </DrawerSection>
      <DrawerSection title={p("slip.deduct")}>
        <MoneyTable
          title={p("slip.deduct")}
          rows={[
            row("insurance", r.insurance.employeeTotal),
            row("tax", r.tax),
            ...itemRows(DEDUCTION_KINDS),
          ]}
          total={row("net", r.net)}
        />
      </DrawerSection>
      {costs && (
        <DrawerSection title={p("slip.company")}>
          <MoneyTable
            title={p("slip.company")}
            rows={[
              row("gross", r.gross),
              row("employerInsurance", r.insurance.employerTotal),
            ]}
            total={row("employerCost", r.employerCost ?? 0)}
          />
          {costs.length > 1 && (
            <V2DrawerInfoGrid
              className="mt-3"
              rows={costs.map((cost) => ({
                key: cost.branchId,
                label: p("slip.costOf", { branch: cost.branchName }),
                value: payMoney(cost.amount),
              }))}
            />
          )}
        </DrawerSection>
      )}
    </>
  );
}
