import type { Meta, StoryObj } from "@storybook/react";
import { caseItem } from "../mocks/garageCaseColumns.fixture";
import { GarageCaseWarningCell } from "./GarageCaseWarningCell";

const meta: Meta<typeof GarageCaseWarningCell> = {
  title: "Core/CasesGarage/GarageCaseWarningCell",
  component: GarageCaseWarningCell,
};

export default meta;

type Story = StoryObj<typeof GarageCaseWarningCell>;

export const Clean: Story = {
  args: { item: caseItem({ dataWarnings: [] }) },
};
export const WarningsAndExcess: Story = {
  args: {
    item: caseItem({
      dataWarnings: ["COST_MISSING", "SUSPECT_DUPLICATE_RECEIPT"],
      overCollectedAmount: 1_500_000,
      overPaidAmount: 250_000,
    }),
  },
};
export const ExcessOnly: Story = {
  args: { item: caseItem({ dataWarnings: [], overCollectedAmount: 500_000 }) },
};
