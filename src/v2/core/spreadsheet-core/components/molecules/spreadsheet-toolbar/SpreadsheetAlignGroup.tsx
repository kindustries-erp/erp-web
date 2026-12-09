import * as React from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  TableCellsMerge,
  WrapText,
} from "lucide-react";
import { SpreadsheetCellAlign, type CellStyle } from "../../../model";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { SpreadsheetToolbarButton as ToolBtn } from "./SpreadsheetToolbarButton";

export interface SpreadsheetAlignGroupProps {
  activeStyle?: CellStyle;
  onApplyStyle: (patch: Partial<CellStyle>) => void;
  /** Vùng chọn đang chứa ô gộp: nút gộp ở trạng thái bật, bấm thì hủy gộp. */
  hasMerge?: boolean;
  /** Vùng chọn nhiều ô (gộp được). */
  canMerge?: boolean;
  onToggleMerge?: () => void;
}

const ICON = "h-3.5 w-3.5";

/** Nhóm canh lề, xuống dòng tự động và gộp ô của toolbar. */
export const SpreadsheetAlignGroup: React.FC<SpreadsheetAlignGroupProps> = ({
  activeStyle: s,
  onApplyStyle: apply,
  hasMerge,
  canMerge,
  onToggleMerge,
}) => {
  const { t } = useV2Translation();
  return (
    <>
      <ToolBtn
        label={t("v2.spreadsheet.style.alignLeft", "Canh trái")}
        icon={<AlignLeft className={ICON} />}
        active={s?.align === SpreadsheetCellAlign.LEFT}
        onClick={() => apply({ align: SpreadsheetCellAlign.LEFT })}
      />
      <ToolBtn
        label={t("v2.spreadsheet.style.alignCenter", "Canh giữa")}
        icon={<AlignCenter className={ICON} />}
        active={s?.align === SpreadsheetCellAlign.CENTER}
        onClick={() => apply({ align: SpreadsheetCellAlign.CENTER })}
      />
      <ToolBtn
        label={t("v2.spreadsheet.style.alignRight", "Canh phải")}
        icon={<AlignRight className={ICON} />}
        active={s?.align === SpreadsheetCellAlign.RIGHT}
        onClick={() => apply({ align: SpreadsheetCellAlign.RIGHT })}
      />
      <ToolBtn
        label={t("v2.spreadsheet.action.wrapText", "Xuống dòng tự động")}
        icon={<WrapText className={ICON} />}
        active={!!s?.wrap}
        onClick={() => apply({ wrap: !s?.wrap })}
      />
      {onToggleMerge && (
        <ToolBtn
          label={
            hasMerge
              ? t("v2.spreadsheet.action.unmergeCells", "Hủy gộp ô")
              : t("v2.spreadsheet.action.mergeCells", "Gộp ô")
          }
          icon={<TableCellsMerge className={ICON} />}
          active={!!hasMerge}
          disabled={!hasMerge && !canMerge}
          onClick={onToggleMerge}
        />
      )}
    </>
  );
};
