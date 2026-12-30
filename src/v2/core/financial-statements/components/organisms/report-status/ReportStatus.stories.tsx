import type { Meta, StoryObj } from "@storybook/react";
import "../../../financialStatements.locale";
import { ReportStatus } from "./ReportStatus";

const meta: Meta<typeof ReportStatus> = {
  title: "V2/Core/FinancialStatements/ReportStatus",
  component: ReportStatus,
  args: { isError: false, isLoading: false },
};
export default meta;

type Story = StoryObj<typeof ReportStatus>;

/** Bảng cân, có số liệu: không hiện gì. */
export const Balanced: Story = { args: { balanced: true } };
export const Unbalanced: Story = {
  args: { balanced: false, unbalancedKey: "b01Unbalanced" },
};
export const Empty: Story = { args: { balanced: true, empty: true } };
export const Loading: Story = { args: { isLoading: true } };
export const LoadError: Story = { args: { isError: true } };
