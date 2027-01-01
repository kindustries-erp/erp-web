import * as React from "react";
import {
  V2ContextMenu,
  V2ContextMenuItemTone,
  type V2ContextMenuGroup,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  CONTEXT_GROUPS,
  CONTEXT_ITEM_DEFS,
  PIVOT_CONTEXT_GROUPS,
} from "./spreadsheetContextMenu.config";
import type { SpreadsheetContextMenuController } from "./useSpreadsheetContextMenu";

export interface SpreadsheetContextMenuProps {
  menu: SpreadsheetContextMenuController;
}

/** Menu chuột phải của lưới (ô, số dòng, tiêu đề cột) dựng trên V2ContextMenu. */
export const SpreadsheetContextMenu: React.FC<SpreadsheetContextMenuProps> = ({
  menu,
}) => {
  const { t } = useV2Translation();
  const groups: V2ContextMenuGroup[] = (
    menu.isPivot ? PIVOT_CONTEXT_GROUPS : CONTEXT_GROUPS
  )[menu.target].map((actions, index) => ({
    id: `${menu.target}-${index}`,
    items: actions.map((action) => {
      const def = CONTEXT_ITEM_DEFS[action];
      return {
        id: action,
        label: t(`v2.spreadsheet.contextMenu.${action}`, def.fallback),
        icon: def.icon,
        shortcut: def.shortcut,
        disabled: menu.disabled[action],
        tone: def.destructive ? V2ContextMenuItemTone.DESTRUCTIVE : undefined,
        onClick: menu.actions[action],
      };
    }),
  }));

  return (
    <V2ContextMenu
      position={menu.position}
      groups={groups}
      onClose={menu.close}
      data-spreadsheet-context-menu={menu.target}
    />
  );
};
SpreadsheetContextMenu.displayName = "SpreadsheetContextMenu";
