import type { Meta, StoryObj } from "@storybook/react";

import "../../../cashflow-vouchers.locale";
import { cashflowDuplicatesFixture } from "../../../test/cashflowVouchers.fixtures";
import { CashflowDuplicateModal } from "./CashflowDuplicateModal";

const meta: Meta<typeof CashflowDuplicateModal> = {
  title: "Core/CashflowVouchers/CashflowDuplicateModal",
  component: CashflowDuplicateModal,
  args: {
    result: cashflowDuplicatesFixture,
    onSaveAnyway: () => undefined,
    onBack: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof CashflowDuplicateModal>;

export const Default: Story = {};

export const Saving: Story = { args: { saving: true } };

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
