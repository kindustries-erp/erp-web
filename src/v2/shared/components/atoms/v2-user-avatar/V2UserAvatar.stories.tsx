import type { Meta, StoryObj } from "@storybook/react";
import { V2UserAvatar } from "./V2UserAvatar";

const meta: Meta<typeof V2UserAvatar> = {
  title: "Components/Atoms/V2UserAvatar",
  component: V2UserAvatar,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof V2UserAvatar>;

export const Default: Story = {
  args: {
    name: "Nhân viên test 1",
    initials: "T1",
    size: "md",
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <V2UserAvatar initials="XS" size="xs" />
      <V2UserAvatar initials="SM" size="sm" />
      <V2UserAvatar initials="MD" size="md" />
      <V2UserAvatar initials="LG" size="lg" />
    </div>
  ),
};
