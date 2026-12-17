import type { Meta, StoryObj } from "@storybook/react";
import { GarageCaseAmountText } from "./GarageCaseAmountText";

const meta: Meta<typeof GarageCaseAmountText> = {
  title: "Core/CasesGarage/GarageCaseAmountText",
  component: GarageCaseAmountText,
};

export default meta;

type Story = StoryObj<typeof GarageCaseAmountText>;

export const Money: Story = { args: { value: 1_500_000 } };
export const Negative: Story = { args: { value: -200_000, tone: "negative" } };
export const NotAvailable: Story = { args: { value: null } };
