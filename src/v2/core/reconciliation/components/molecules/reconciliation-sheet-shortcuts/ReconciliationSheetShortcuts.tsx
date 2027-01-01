import type * as React from "react";
import { Keyboard } from "lucide-react";
import { V2Button, V2Popover, V2Text } from "@/v2/shared/components";
import { V2Kbd } from "@/v2/shared/components/atoms/v2-kbd";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import "../../../reconciliation.locale";

/** Phím của lưới đối soát; nhãn ở `sheetGrid.shortcuts.<key>`. */
const SHORTCUTS: { key: string; keys: string[][] }[] = [
  { key: "edit", keys: [["F2"]] },
  { key: "next", keys: [["Enter"], ["Tab"]] },
  { key: "extend", keys: [["Shift", "←↑→↓"]] },
  { key: "jump", keys: [["Ctrl", "←↑→↓"]] },
  { key: "all", keys: [["Ctrl", "A"]] },
  {
    key: "copy",
    keys: [
      ["Ctrl", "C"],
      ["Ctrl", "X"],
      ["Ctrl", "V"],
    ],
  },
  {
    key: "fill",
    keys: [
      ["Ctrl", "D"],
      ["Ctrl", "R"],
    ],
  },
  { key: "clear", keys: [["Delete"]] },
  { key: "today", keys: [["Ctrl", ";"]] },
  {
    key: "undo",
    keys: [
      ["Ctrl", "Z"],
      ["Ctrl", "Y"],
    ],
  },
  { key: "find", keys: [["Ctrl", "F"]] },
  {
    key: "sheet",
    keys: [
      ["Ctrl", "Shift", "PgUp"],
      ["Ctrl", "Shift", "PgDn"],
    ],
  },
];

/** Nút xem danh sách phím tắt của lưới đối soát. */
export const ReconciliationSheetShortcuts: React.FC = () => {
  const k = useReconciliationText();
  const title = k("sheetGrid.shortcuts.title");
  return (
    <V2Popover
      align="end"
      arrow={false}
      title={title}
      trigger={
        <V2Button
          size="sm"
          variant="ghost"
          aria-label={title}
          title={title}
          leftIcon={<Keyboard aria-hidden className="h-4 w-4" />}
        />
      }
      content={
        <div className="flex w-80 max-w-full flex-col gap-2">
          {SHORTCUTS.map(({ key, keys }) => (
            <div key={key} className="flex items-center justify-between gap-4">
              <V2Text variant="body-sm">
                {k(`sheetGrid.shortcuts.${key}`)}
              </V2Text>
              <div className="flex shrink-0 gap-2">
                {keys.map((combo) => (
                  <V2Kbd key={combo.join("+")} keys={combo} />
                ))}
              </div>
            </div>
          ))}
        </div>
      }
    />
  );
};
ReconciliationSheetShortcuts.displayName = "ReconciliationSheetShortcuts";
