import type { Meta, StoryObj } from "@storybook/react";
import { FORMULA_CATALOG } from "../../../model";
import { FormulaAssistPopover } from "./FormulaAssistPopover";

const meta: Meta<typeof FormulaAssistPopover> = {
  title: "Core/Spreadsheet/FormulaAssistPopover",
  component: FormulaAssistPopover,
};

export default meta;
type Story = StoryObj<typeof FormulaAssistPopover>;

export const Autocomplete: Story = {
  args: {
    context: {
      kind: "autocomplete",
      prefix: "SU",
      matches: [
        FORMULA_CATALOG.SUM,
        FORMULA_CATALOG.SUMIF,
        FORMULA_CATALOG.SUMIFS,
      ],
    },
    selectedIndex: 0,
    onSelectFunction: () => {},
  },
};

export const Signature: Story = {
  args: {
    context: {
      kind: "signature",
      fn: FORMULA_CATALOG.IF,
      paramIndex: 1,
    },
    selectedIndex: 0,
    onSelectFunction: () => {},
  },
};
