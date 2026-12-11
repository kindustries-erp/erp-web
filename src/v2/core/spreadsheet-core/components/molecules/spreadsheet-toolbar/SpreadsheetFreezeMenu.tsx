import * as React from "react";
import { Lock } from "lucide-react";
import { SpreadsheetFreezeMode } from "../../../model";
import { V2Dropdown } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { SpreadsheetToolbarButton as ToolBtn } from "./SpreadsheetToolbarButton";

const FREEZE_OPTIONS: { mode: SpreadsheetFreezeMode; fallback: string }[] = [
  { mode: SpreadsheetFreezeMode.FIRST_ROW, fallback: "Cố định dòng 1" },
  { mode: SpreadsheetFreezeMode.FIRST_COL, fallback: "Cố định cột A" },
  {
    mode: SpreadsheetFreezeMode.AT_SELECTION,
    fallback: "Cố định đến ô đang chọn",
  },
  { mode: SpreadsheetFreezeMode.NONE, fallback: "Bỏ cố định" },
];

export interface SpreadsheetFreezeMenuProps {
  freezeRow?: number;
  freezeCol?: number;
  onFreeze: (mode: SpreadsheetFreezeMode) => void;
}

/** Menu "Cố định": dòng 1, cột A, dòng + cột tới ô hiện hành, hoặc bỏ cố định. */
export const SpreadsheetFreezeMenu: React.FC<SpreadsheetFreezeMenuProps> = ({
  freezeRow = 0,
  freezeCol = 0,
  onFreeze,
}) => {
  const { t } = useV2Translation();
  const isFrozen = freezeRow > 0 || freezeCol > 0;
  return (
    <V2Dropdown
      trigger={
        <ToolBtn
          label={t("v2.spreadsheet.freeze.label", "Cố định dòng/cột")}
          icon={<Lock className="h-3.5 w-3.5" />}
          active={isFrozen}
        />
      }
      items={FREEZE_OPTIONS.map(({ mode, fallback }) => ({
        key: mode,
        label: t(`v2.spreadsheet.freeze.${mode}`, fallback),
        disabled: mode === SpreadsheetFreezeMode.NONE && !isFrozen,
        onClick: () => onFreeze(mode),
      }))}
    />
  );
};
SpreadsheetFreezeMenu.displayName = "SpreadsheetFreezeMenu";
