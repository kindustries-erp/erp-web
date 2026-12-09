import * as React from "react";
import type { CellStyle } from "../../../model";
import { V2Combobox } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

/** Cỡ chữ mặc định của ô (khớp `text-xs` của lưới). */
export const SPREADSHEET_DEFAULT_FONT_SIZE = 12;
const FONT_SIZES = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36];
const OPTIONS = FONT_SIZES.map((n) => ({ value: String(n), label: String(n) }));

export interface SpreadsheetFontSizeSelectProps {
  activeStyle?: CellStyle;
  onApplyStyle: (patch: Partial<CellStyle>) => void;
}

/** Chọn cỡ chữ (8–36) cho vùng đang chọn. */
export const SpreadsheetFontSizeSelect: React.FC<
  SpreadsheetFontSizeSelectProps
> = ({ activeStyle, onApplyStyle }) => {
  const { t } = useV2Translation();
  return (
    <V2Combobox
      className="w-16 shrink-0"
      aria-label={t("v2.spreadsheet.style.fontSize", "Cỡ chữ")}
      searchable={false}
      options={OPTIONS}
      value={String(activeStyle?.fontSize ?? SPREADSHEET_DEFAULT_FONT_SIZE)}
      onValueChange={(next) => next && onApplyStyle({ fontSize: Number(next) })}
    />
  );
};
