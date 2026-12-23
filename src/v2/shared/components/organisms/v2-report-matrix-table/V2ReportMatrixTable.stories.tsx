import type { Meta, StoryObj } from "@storybook/react";
import { V2ReportMatrixTable } from "./V2ReportMatrixTable";
import type { V2ReportMatrixRow } from "./V2ReportMatrixTable.type";

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const months = (base: number) => MONTHS.map((m) => base * m);

const rowsOf = (labels: Record<string, string>): V2ReportMatrixRow[] => [
  {
    key: "01",
    code: "01",
    label: labels.revenue,
    values: months(1_000_000),
    trailing: 78_000_000,
  },
  {
    key: "02",
    code: "02",
    label: labels.deduction,
    level: 1,
    values: months(-50_000),
    trailing: -3_900_000,
  },
  {
    key: "10",
    code: "10",
    label: labels.net,
    tone: "total",
    values: months(950_000),
    trailing: 74_100_000,
  },
  {
    key: "UNMAPPED",
    label: labels.unmapped,
    tone: "extra",
    values: MONTHS.map(() => null),
    trailing: null,
  },
];

const meta: Meta<typeof V2ReportMatrixTable> = {
  title: "Components/Organisms/V2ReportMatrixTable",
  component: V2ReportMatrixTable,
  tags: ["autodocs"],
};
export default meta;

type Story = StoryObj<typeof V2ReportMatrixTable>;

/** Báo cáo theo năm (tiếng Việt). */
export const Vietnamese: Story = {
  args: {
    rows: rowsOf({
      revenue: "Doanh thu bán hàng",
      deduction: "Các khoản giảm trừ",
      net: "Doanh thu thuần",
      unmapped: "Chưa phân loại",
    }),
    itemHeader: "Chỉ tiêu",
    codeHeader: "Mã",
    periodHeaders: MONTHS.map((m) => `T${m}`),
    trailingHeader: "Cả năm",
  },
};

/** Bảng cân đối có cột đầu năm (English). */
export const EnglishWithOpening: Story = {
  args: {
    rows: rowsOf({
      revenue: "Sales revenue",
      deduction: "Deductions",
      net: "Net revenue",
      unmapped: "Unmapped",
    }).map((r) => ({ ...r, leading: r.trailing })),
    itemHeader: "Item",
    codeHeader: "Code",
    periodHeaders: MONTHS.map((m) => `M${m}`),
    leadingHeader: "Opening",
    trailingHeader: "Closing",
  },
};
