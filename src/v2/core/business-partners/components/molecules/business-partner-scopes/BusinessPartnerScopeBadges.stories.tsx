import type { Meta, StoryObj } from "@storybook/react";
import { BusinessPartnerScopeBadges } from "./BusinessPartnerScopeBadges";

const meta: Meta<typeof BusinessPartnerScopeBadges> = {
  title: "V2/Core/BusinessPartners/BusinessPartnerScopeBadges",
  component: BusinessPartnerScopeBadges,
};
export default meta;

type Story = StoryObj<typeof BusinessPartnerScopeBadges>;

export const TwoScopes: Story = {
  args: {
    scopes: [
      { groupKey: "GARAGE", role: "CUSTOMER", localCode: "KHG-0012" },
      { groupKey: "VINFAST", role: "CUSTOMER" },
    ],
  },
};

export const Empty: Story = { args: { scopes: [] } };
