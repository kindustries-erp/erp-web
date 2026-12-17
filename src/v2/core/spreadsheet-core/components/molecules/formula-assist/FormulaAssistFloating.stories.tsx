import type { Meta, StoryObj } from "@storybook/react";
import { V2Input } from "@/v2/shared/components";
import { FORMULA_CATALOG } from "../../../model";
import { FormulaAssistFloating } from "./FormulaAssistFloating";

const meta: Meta<typeof FormulaAssistFloating> = {
  title: "Core/Spreadsheet/FormulaAssistFloating",
  component: FormulaAssistFloating,
};

export default meta;
type Story = StoryObj<typeof FormulaAssistFloating>;

/** Ô nhập nằm trong khung `overflow-hidden` cao 32px: gợi ý vẫn hiện đủ nhờ portal. */
export const InsideClippedCell: Story = {
  args: {
    context: {
      kind: "autocomplete",
      prefix: "VL",
      matches: [FORMULA_CATALOG.VLOOKUP],
    },
    selectedIndex: 0,
    onSelectFunction: () => {},
  },
  render: (args) => (
    <div className="h-8 w-40 overflow-hidden rounded-md border border-border">
      <FormulaAssistFloating {...args}>
        <div>
          <V2Input defaultValue="=VL" variant="ghost" />
        </div>
      </FormulaAssistFloating>
    </div>
  ),
};
