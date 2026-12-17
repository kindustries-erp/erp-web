import type { Meta, StoryObj } from "@storybook/react";
import { caseItem } from "../mocks/garageCaseColumns.fixture";
import { GarageCaseExclusionCell } from "./GarageCaseExclusionCell";

const meta: Meta<typeof GarageCaseExclusionCell> = {
  title: "Core/CasesGarage/GarageCaseExclusionCell",
  component: GarageCaseExclusionCell,
};

export default meta;

type Story = StoryObj<typeof GarageCaseExclusionCell>;

const base = {
  item: caseItem(),
  canUpdate: true,
  onChange: () => undefined,
};

export const NoRules: Story = { args: base };
export const BothRules: Story = {
  args: {
    ...base,
    item: caseItem({ excludeFromReports: true, excludeFromDebt: true }),
  },
};
