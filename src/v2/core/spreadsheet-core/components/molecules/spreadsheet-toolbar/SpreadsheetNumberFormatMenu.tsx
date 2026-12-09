import * as React from "react";
import {
  SpreadsheetCellFormat,
  type CellFormatType,
  type CellStyle,
} from "../../../model";
import { V2Combobox } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { SpreadsheetToolbarButton as ToolBtn } from "./SpreadsheetToolbarButton";

const FORMAT_OPTIONS: { key: CellFormatType; fallback: string }[] = [
  { key: SpreadsheetCellFormat.GENERAL, fallback: "Chung" },
  { key: SpreadsheetCellFormat.NUMBER, fallback: "Số (#,##0)" },
  { key: SpreadsheetCellFormat.CURRENCY_VND, fallback: "Tiền tệ VNĐ" },
  { key: SpreadsheetCellFormat.PERCENT, fallback: "Phần trăm (%)" },
  { key: SpreadsheetCellFormat.DATE, fallback: "Ngày tháng" },
];

export interface SpreadsheetNumberFormatMenuProps {
  activeStyle?: CellStyle;
  onApplyStyle: (patch: Partial<CellStyle>) => void;
}

/** Chọn kiểu định dạng số và tăng/giảm số lẻ của ô đang chọn. */
export const SpreadsheetNumberFormatMenu: React.FC<
  SpreadsheetNumberFormatMenuProps
> = ({ activeStyle, onApplyStyle }) => {
  const { t } = useV2Translation();
  const decimals = activeStyle?.decimalPlaces ?? 2;
  const decimalButton = (label: string, text: string, next: number) => (
    <ToolBtn
      label={label}
      icon={text}
      onClick={() => onApplyStyle({ decimalPlaces: next })}
      className="h-8 shrink-0 px-1.5 font-mono text-xs"
    />
  );

  const options = FORMAT_OPTIONS.map((opt) => ({
    value: opt.key,
    label: t(`v2.spreadsheet.format.${opt.key}`, opt.fallback),
  }));

  return (
    <>
      <V2Combobox
        className="w-36 shrink-0"
        aria-label={t("v2.spreadsheet.format.label", "Định dạng")}
        searchable={false}
        options={options}
        value={activeStyle?.format ?? SpreadsheetCellFormat.GENERAL}
        onValueChange={(next) =>
          next && onApplyStyle({ format: next as SpreadsheetCellFormat })
        }
      />
      {decimalButton(
        t("v2.spreadsheet.action.increaseDecimal", "Tăng số lẻ"),
        ".0+",
        Math.min(6, decimals + 1),
      )}
      {decimalButton(
        t("v2.spreadsheet.action.decreaseDecimal", "Giảm số lẻ"),
        ".0-",
        Math.max(0, decimals - 1),
      )}
    </>
  );
};
