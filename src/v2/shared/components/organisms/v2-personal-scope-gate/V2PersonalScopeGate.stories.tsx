import type { Meta, StoryObj } from "@storybook/react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2PersonalScopeGate } from "./V2PersonalScopeGate";

const meta: Meta<typeof V2PersonalScopeGate> = {
  title: "Components/Organisms/V2PersonalScopeGate",
  component: V2PersonalScopeGate,
  parameters: { layout: "centered" },
};

export default meta;
type Story = StoryObj<typeof V2PersonalScopeGate>;

export const AllowedForOwner: Story = {
  args: {
    children: <V2Text>Personal User Content</V2Text>,
  },
};

export const CustomFallback: Story = {
  args: {
    fallback: <V2Text>Personal Space Blocked</V2Text>,
    children: <V2Text>Personal User Content</V2Text>,
  },
};
