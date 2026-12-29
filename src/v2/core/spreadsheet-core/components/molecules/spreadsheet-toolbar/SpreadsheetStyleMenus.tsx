import { SpreadsheetBorderPreset } from "../../../model";
import * as React from "react";
import { Grid3x3, Paintbrush, Type } from "lucide-react";
import { V2Button, V2Popover } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { SpreadsheetToolbarButton as ToolBtn } from "./SpreadsheetToolbarButton";
import type { CellStyle } from "../../../model";
import type { BorderPreset } from "../../../hooks/spreadsheetState.helper";

const TEXT_COLORS = [
  "#111827",
  "#4b5563",
  "#dc2626",
  "#d97706",
  "#059669",
  "#0d9488",
  "#7c3aed",
];

const BG_COLORS = [
  "#ffffff",
  "#f3f4f6",
  "#fee2e2",
  "#fef3c7",
  "#d1fae5",
  "#ccfbf1",
  "#f3e8ff",
];

const BORDER_OPTIONS: {
  key: BorderPreset;
  labelKey: string;
  fallback: string;
}[] = [
  {
    key: SpreadsheetBorderPreset.ALL,
    labelKey: "v2.spreadsheet.style.borderAll",
    fallback: "Tất cả viền",
  },
  {
    key: SpreadsheetBorderPreset.OUTER,
    labelKey: "v2.spreadsheet.style.borderOuter",
    fallback: "Viền ngoài",
  },
  {
    key: SpreadsheetBorderPreset.TOP,
    labelKey: "v2.spreadsheet.style.borderTop",
    fallback: "Viền trên",
  },
  {
    key: SpreadsheetBorderPreset.BOTTOM,
    labelKey: "v2.spreadsheet.style.borderBottom",
    fallback: "Viền dưới",
  },
  {
    key: SpreadsheetBorderPreset.LEFT,
    labelKey: "v2.spreadsheet.style.borderLeft",
    fallback: "Viền trái",
  },
  {
    key: SpreadsheetBorderPreset.RIGHT,
    labelKey: "v2.spreadsheet.style.borderRight",
    fallback: "Viền phải",
  },
  {
    key: SpreadsheetBorderPreset.NONE,
    labelKey: "v2.spreadsheet.style.borderNone",
    fallback: "Xóa viền",
  },
];

export const SpreadsheetStyleMenus: React.FC<{
  onApplyStyle: (patch: Partial<CellStyle>) => void;
  onApplyBorder: (preset: BorderPreset) => void;
}> = ({ onApplyStyle, onApplyBorder }) => {
  const { t } = useV2Translation();
  const [borderOpen, setBorderOpen] = React.useState(false);

  return (
    <div className="flex items-center gap-0.5">
      <V2Popover
        className="w-auto p-2"
        trigger={
          <ToolBtn
            label={t("v2.spreadsheet.style.textColor", "Màu chữ")}
            icon={<Type className="h-3.5 w-3.5" />}
          />
        }
        content={
          <div className="flex items-center gap-1.5">
            {TEXT_COLORS.map((hex) => (
              <V2Button
                key={hex}
                type="button"
                variant="outline"
                size="icon-xs"
                aria-label={t("v2.spreadsheet.style.colorSwatch", {
                  color: hex,
                })}
                onClick={() => onApplyStyle({ color: hex })}
                className="h-5 w-5 rounded-md border-border hover:opacity-80"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        }
      />

      <V2Popover
        className="w-auto p-2"
        trigger={
          <ToolBtn
            label={t("v2.spreadsheet.style.bgColor", "Màu nền ô")}
            icon={<Paintbrush className="h-3.5 w-3.5" />}
          />
        }
        content={
          <div className="flex items-center gap-1.5">
            {BG_COLORS.map((hex) => (
              <V2Button
                key={hex}
                type="button"
                variant="outline"
                size="icon-xs"
                aria-label={t("v2.spreadsheet.style.colorSwatch", {
                  color: hex,
                })}
                onClick={() =>
                  onApplyStyle({ bg: hex === "#ffffff" ? undefined : hex })
                }
                className="h-5 w-5 rounded-md border-border hover:opacity-80"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        }
      />

      <V2Popover
        open={borderOpen}
        onOpenChange={setBorderOpen}
        className="w-40 p-1"
        trigger={
          <ToolBtn
            label={t("v2.spreadsheet.style.border", "Đường viền")}
            icon={<Grid3x3 className="h-3.5 w-3.5" />}
          />
        }
        content={
          <div className="flex flex-col gap-0.5">
            {BORDER_OPTIONS.map((opt) => (
              <V2Button
                key={opt.key}
                variant="ghost"
                size="xs"
                className="justify-start text-xs h-7"
                onClick={() => {
                  onApplyBorder(opt.key);
                  setBorderOpen(false);
                }}
              >
                {t(opt.labelKey, opt.fallback)}
              </V2Button>
            ))}
          </div>
        }
      />
    </div>
  );
};
