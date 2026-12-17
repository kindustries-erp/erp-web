import type { Meta, StoryObj } from "@storybook/react";

import "../../../operating-expenses.locale";
import { OpexRecurringConfirmModal } from "./OpexRecurringConfirmModal";

const meta: Meta<typeof OpexRecurringConfirmModal> = {
  title: "Core/OperatingExpenses/OpexRecurringConfirmModal",
  component: OpexRecurringConfirmModal,
  tags: ["autodocs"],
  args: {
    open: true,
    futureCount: 12,
    onConfirm: () => undefined,
    onCancel: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof OpexRecurringConfirmModal>;

export const Default: Story = {};
