import type { Meta, StoryObj } from "@storybook/react";
import { GarageCaseMarginBadge } from "./GarageCaseMarginBadge";

const meta: Meta<typeof GarageCaseMarginBadge> = {
  title: "Core/CasesGarage/GarageCaseMarginBadge",
  component: GarageCaseMarginBadge,
};

export default meta;

type Story = StoryObj<typeof GarageCaseMarginBadge>;

export const Loss: Story = { args: { margin: -12.5 } };
export const Good: Story = { args: { margin: 65 } };
export const NoRevenue: Story = { args: { margin: null } };
