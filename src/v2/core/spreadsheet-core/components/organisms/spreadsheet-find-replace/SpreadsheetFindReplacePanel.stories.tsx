import type { Meta, StoryObj } from "@storybook/react";
import { SpreadsheetFindScope } from "../../../model";
import type { SpreadsheetFindReplace } from "../../../hooks/useSpreadsheetFindReplace";
import { SpreadsheetFindReplacePanel } from "./SpreadsheetFindReplacePanel";

const noop = () => {};
const find = {
  open: true,
  showReplace: true,
  openPanel: noop,
  close: noop,
  query: "Hà Nội",
  setQuery: noop,
  replacement: "HN",
  setReplacement: noop,
  matchCase: true,
  toggleMatchCase: noop,
  scope: SpreadsheetFindScope.VALUES,
  toggleScope: noop,
  matches: ["A1", "B3", "C7"],
  index: 1,
  next: noop,
  prev: noop,
  replaceCurrent: noop,
  replaceAll: noop,
} as SpreadsheetFindReplace;

const meta: Meta<typeof SpreadsheetFindReplacePanel> = {
  title: "Core/Spreadsheet/SpreadsheetFindReplacePanel",
  component: SpreadsheetFindReplacePanel,
  decorators: [
    (Story) => (
      <div className="relative h-64 w-[420px]">
        <Story />
      </div>
    ),
  ],
};
export default meta;

export const Replace: StoryObj<typeof SpreadsheetFindReplacePanel> = {
  args: { find },
};
export const FindOnly: StoryObj<typeof SpreadsheetFindReplacePanel> = {
  args: { find: { ...find, showReplace: false } },
};
