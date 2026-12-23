import type { Meta, StoryObj } from "@storybook/react";
import "../../../cashflow-vouchers.locale";
import { CashflowB03ReportTable } from "./CashflowB03ReportTable";

const months = (v: number) => Array.from({ length: 12 }, () => v);

const meta: Meta<typeof CashflowB03ReportTable> = {
  title: "V2/Core/CashflowVouchers/CashflowB03ReportTable",
  component: CashflowB03ReportTable,
};
export default meta;

/** Nhãn chỉ tiêu lấy theo mã B03 (VI/EN theo thanh Locale). */
export const Default: StoryObj<typeof CashflowB03ReportTable> = {
  args: {
    rows: [
      {
        code: "01",
        label: "x",
        kind: "line",
        months: months(1_000_000),
        total: 12_000_000,
      },
      {
        code: "04",
        label: "x",
        kind: "line",
        months: months(-10_000),
        total: -120_000,
      },
      {
        code: "UNCLASSIFIED",
        label: "x",
        kind: "extra",
        months: months(0),
        total: 0,
      },
      {
        code: "70",
        label: "x",
        kind: "balance",
        months: months(0),
        total: 11_880_000,
      },
    ],
  },
};
