import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseEntry.locale";
import { GarageCaseEntryBulkBar } from "./GarageCaseEntryBulkBar";

const meta: Meta<typeof GarageCaseEntryBulkBar> = {
  title: "Core/CasesGarage/GarageCaseEntryBulkBar",
  component: GarageCaseEntryBulkBar,
  args: {
    onApplyTax: () => undefined,
    onApplyDiscountPct: () => undefined,
  },
};

export default meta;

type Story = StoryObj<typeof GarageCaseEntryBulkBar>;

export const Default: Story = {};
