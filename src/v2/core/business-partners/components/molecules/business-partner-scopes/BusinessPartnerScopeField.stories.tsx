import type { Meta, StoryObj } from "@storybook/react";
import { BusinessPartnerScopeField } from "./BusinessPartnerScopeField";

const meta: Meta<typeof BusinessPartnerScopeField> = {
  title: "V2/Core/BusinessPartners/BusinessPartnerScopeField",
  component: BusinessPartnerScopeField,
  args: { value: ["GARAGE"], onChange: () => undefined },
};
export default meta;

type Story = StoryObj<typeof BusinessPartnerScopeField>;

export const Editing: Story = { args: { viewing: false } };

export const Viewing: Story = {
  args: {
    viewing: true,
    scopes: [{ groupKey: "GARAGE", role: "CUSTOMER", localCode: "KHG-0012" }],
  },
};
