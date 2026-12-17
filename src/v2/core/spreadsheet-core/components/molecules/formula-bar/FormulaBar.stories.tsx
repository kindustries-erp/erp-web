import type { Meta, StoryObj } from "@storybook/react";
import { FormulaBar } from "./FormulaBar";

const meta: Meta<typeof FormulaBar> = {
  title: "Core/Spreadsheet/FormulaBar",
  component: FormulaBar,
  args: {
    selectionRef: "A1:C5",
    value: "=SUM(A1:A5)",
    onChange: () => undefined,
    onCommit: () => undefined,
    onCancel: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof FormulaBar>;

export const Default: Story = {};
