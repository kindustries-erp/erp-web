import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import "../../../cashflow-vouchers.locale";
import type { CashflowB03ReportData } from "../../../domain/types/cashflowB03.types";
import { CashflowB03Report } from "./CashflowB03Report";

const months = (v: number) => Array.from({ length: 12 }, (_, i) => v * (i + 1));

const report: CashflowB03ReportData = {
  form: "B03-DNN",
  regime: "TT133",
  year: 2026,
  branchId: null,
  rows: [
    {
      code: "01",
      label: "x",
      kind: "line",
      months: months(2_000_000),
      total: 156_000_000,
    },
    {
      code: "02",
      label: "x",
      kind: "line",
      months: months(-800_000),
      total: -62_400_000,
    },
    {
      code: "04",
      label: "x",
      kind: "line",
      months: months(-50_000),
      total: -3_900_000,
    },
    {
      code: "20",
      label: "x",
      kind: "total",
      months: months(1_150_000),
      total: 89_700_000,
    },
    {
      code: "60",
      label: "x",
      kind: "balance",
      months: months(0),
      total: 10_000_000,
    },
    {
      code: "70",
      label: "x",
      kind: "balance",
      months: months(0),
      total: 99_700_000,
    },
  ],
};

function ReportStory(props: {
  isLoading?: boolean;
  isError?: boolean;
  empty?: boolean;
}) {
  const [year, setYear] = React.useState(2026);
  return (
    <CashflowB03Report
      year={year}
      onYearChange={setYear}
      currentYear={2026}
      report={props.empty ? { ...report, rows: [] } : report}
      isLoading={props.isLoading}
      isError={props.isError}
    />
  );
}

const meta: Meta<typeof ReportStory> = {
  title: "V2/Core/CashflowVouchers/CashflowB03Report",
  component: ReportStory,
};
export default meta;

type Story = StoryObj<typeof ReportStory>;

export const Default: Story = {};
export const Empty: Story = { args: { empty: true } };
export const Loading: Story = { args: { isLoading: true } };
export const LoadError: Story = { args: { isError: true } };
