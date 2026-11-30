import type { Meta, StoryObj } from "@storybook/react";
import { GarageCaseAmountNote } from "./GarageCaseAmountNote";

const meta: Meta<typeof GarageCaseAmountNote> = {
  title: "Core/CasesGarage/GarageCaseAmountNote",
  component: GarageCaseAmountNote,
  args: {
    noteKey: "supplierExcessNote",
    noteFallback: "Chi vượt NCC {{amount}}",
    children: "3.000.000 ₫",
  },
};

export default meta;

type Story = StoryObj<typeof GarageCaseAmountNote>;

export const WithNote: Story = { args: { noteAmount: 377_400 } };
export const WithoutNote: Story = { args: { noteAmount: 0 } };
