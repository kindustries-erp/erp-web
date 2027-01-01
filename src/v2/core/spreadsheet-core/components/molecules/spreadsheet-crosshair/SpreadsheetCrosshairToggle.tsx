import type * as React from "react";
import { Crosshair } from "lucide-react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../spreadsheet.locale";
import { useSpreadsheetCrosshairStore } from "../../../stores/useSpreadsheetCrosshairStore";
import { SpreadsheetToolbarButton } from "../spreadsheet-toolbar";

/** Nút bật, tắt tô sáng hàng và cột của ô đang đứng. */
export const SpreadsheetCrosshairToggle: React.FC = () => {
  const { t } = useV2Translation();
  const { enabled, toggle } = useSpreadsheetCrosshairStore();
  return (
    <SpreadsheetToolbarButton
      label={t("v2.spreadsheet.action.crosshair")}
      icon={<Crosshair className="h-3.5 w-3.5" />}
      active={enabled}
      onClick={toggle}
    />
  );
};
SpreadsheetCrosshairToggle.displayName = "SpreadsheetCrosshairToggle";
