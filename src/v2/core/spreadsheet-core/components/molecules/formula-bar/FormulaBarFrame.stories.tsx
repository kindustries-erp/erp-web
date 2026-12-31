import type { Meta, StoryObj } from "@storybook/react";
import { V2Input } from "@/v2/shared/components";
import { FormulaBarFrame } from "./FormulaBarFrame";

const meta: Meta<typeof FormulaBarFrame> = {
  title: "Core/Spreadsheet/FormulaBarFrame",
  component: FormulaBarFrame,
  args: {
    selectionRef: "C5",
    children: <V2Input defaultValue="1500000" aria-label="Nội dung ô" />,
  },
};
export default meta;

export const Default: StoryObj<typeof FormulaBarFrame> = {};
