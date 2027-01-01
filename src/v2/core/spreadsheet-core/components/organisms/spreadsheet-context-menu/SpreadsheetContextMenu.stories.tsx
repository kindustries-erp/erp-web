import type { Meta, StoryObj } from "@storybook/react";
import {
  SpreadsheetContextAction as Action,
  SpreadsheetContextTarget as Target,
} from "../../../model";
import { SpreadsheetContextMenu } from "./SpreadsheetContextMenu";
import type { SpreadsheetContextMenuController } from "./useSpreadsheetContextMenu";

const noop = () => {};
const menu = (target: Target): SpreadsheetContextMenuController => ({
  position: { x: 160, y: 80 },
  target,
  open: noop,
  close: noop,
  actions: Object.fromEntries(
    Object.values(Action).map((a) => [a, noop]),
  ) as Record<Action, () => void>,
  isPivot: false,
  disabled: { [Action.FILTER_BY_VALUE]: target !== Target.CELL },
});

const meta: Meta<typeof SpreadsheetContextMenu> = {
  title: "Core/Spreadsheet/SpreadsheetContextMenu",
  component: SpreadsheetContextMenu,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof SpreadsheetContextMenu>;

export const Cell: Story = { args: { menu: menu(Target.CELL) } };
export const RowHeader: Story = { args: { menu: menu(Target.ROW_HEADER) } };
export const ColumnHeader: Story = { args: { menu: menu(Target.COL_HEADER) } };
