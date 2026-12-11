import type { Meta, StoryObj } from "@storybook/react";

import "../../../operating-expenses.locale";
import { OpexRecurrenceFields } from "./OpexRecurrenceFields";

const meta: Meta<typeof OpexRecurrenceFields> = {
  title: "Core/OperatingExpenses/OpexRecurrenceFields",
  component: OpexRecurrenceFields,
  tags: ["autodocs"],
  args: {
    value: { recurring: true, until: { year: 2027, month: 3 } },
    onChange: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof OpexRecurrenceFields>;

export const Default: Story = {};
