import * as React from "react";
import {
  ArrowDownZA,
  ArrowUpAZ,
  BetweenHorizontalEnd,
  BetweenVerticalEnd,
  Bold,
  Eraser,
  Filter,
  Italic,
  Redo2,
  Table2,
  Strikethrough,
  Underline,
  Undo2,
} from "lucide-react";
import type { CellStyle, SpreadsheetFreezeMode } from "../../../model";
import { V2Divider } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { BorderPreset } from "../../../hooks/spreadsheetState.helper";
import { SpreadsheetAlignGroup } from "./SpreadsheetAlignGroup";
import { SpreadsheetFontSizeSelect } from "./SpreadsheetFontSizeSelect";
import { SpreadsheetFreezeMenu } from "./SpreadsheetFreezeMenu";
import { SpreadsheetNumberFormatMenu } from "./SpreadsheetNumberFormatMenu";
import { SpreadsheetStyleMenus } from "./SpreadsheetStyleMenus";
import { SpreadsheetToolbarButton as ToolBtn } from "./SpreadsheetToolbarButton";

export interface SpreadsheetToolbarProps {
  activeStyle?: CellStyle;
  canUndo: boolean;
  canRedo: boolean;
  hasFilter: boolean;
  freezeRow?: number;
  freezeCol?: number;
  onUndo: () => void;
  onRedo: () => void;
  onApplyStyle: (patch: Partial<CellStyle>) => void;
  onApplyBorder: (preset: BorderPreset) => void;
  onClearFormat: () => void;
  onToggleFilter: () => void;
  onFreeze: (mode: SpreadsheetFreezeMode) => void;
  onSortAsc: () => void;
  onSortDesc: () => void;
  onAddRow: () => void;
  onAddCol: () => void;
  /** Gộp ô: xem `SpreadsheetAlignGroup`. Không truyền `onToggleMerge` thì ẩn nút. */
  hasMerge?: boolean;
  canMerge?: boolean;
  onToggleMerge?: () => void;
  /** Nút Pivot: tạo pivot, hoặc hiện/ẩn bảng cấu hình khi đang ở sheet pivot. */
  onPivot?: () => void;
  isPivot?: boolean;
  pivotPanelOpen?: boolean;
}

const ICON = "h-3.5 w-3.5";
const Divider = () => (
  <V2Divider orientation="vertical" className="mx-0.5 h-5" />
);

export const SpreadsheetToolbar: React.FC<SpreadsheetToolbarProps> = (
  props,
) => {
  const { activeStyle: s, onApplyStyle: apply } = props;
  const { t } = useV2Translation();

  return (
    <div className="flex w-max flex-nowrap items-center gap-0.5">
      <ToolBtn
        label={t("v2.spreadsheet.action.undo", "Hoàn tác")}
        icon={<Undo2 className={ICON} />}
        disabled={!props.canUndo}
        onClick={props.onUndo}
      />
      <ToolBtn
        label={t("v2.spreadsheet.action.redo", "Làm lại")}
        icon={<Redo2 className={ICON} />}
        disabled={!props.canRedo}
        onClick={props.onRedo}
      />
      {props.onPivot && (
        <ToolBtn
          label={t(
            `v2.spreadsheet.pivot.${
              !props.isPivot
                ? "create"
                : props.pivotPanelOpen
                  ? "hidePanel"
                  : "showPanel"
            }`,
          )}
          icon={<Table2 className={ICON} />}
          active={props.isPivot ? Boolean(props.pivotPanelOpen) : undefined}
          onClick={props.onPivot}
        />
      )}
      <Divider />
      <SpreadsheetFontSizeSelect activeStyle={s} onApplyStyle={apply} />
      <ToolBtn
        label={t("v2.spreadsheet.style.bold", "In đậm")}
        icon={<Bold className={ICON} />}
        active={!!s?.bold}
        onClick={() => apply({ bold: !s?.bold })}
      />
      <ToolBtn
        label={t("v2.spreadsheet.style.italic", "In nghiêng")}
        icon={<Italic className={ICON} />}
        active={!!s?.italic}
        onClick={() => apply({ italic: !s?.italic })}
      />
      <ToolBtn
        label={t("v2.spreadsheet.style.underline", "Gạch chân")}
        icon={<Underline className={ICON} />}
        active={!!s?.underline}
        onClick={() => apply({ underline: !s?.underline })}
      />
      <ToolBtn
        label={t("v2.spreadsheet.style.strike", "Gạch ngang")}
        icon={<Strikethrough className={ICON} />}
        active={!!s?.strike}
        onClick={() => apply({ strike: !s?.strike })}
      />
      <SpreadsheetStyleMenus
        onApplyStyle={apply}
        onApplyBorder={props.onApplyBorder}
      />
      <Divider />
      <SpreadsheetAlignGroup
        activeStyle={s}
        onApplyStyle={apply}
        hasMerge={props.hasMerge}
        canMerge={props.canMerge}
        onToggleMerge={props.onToggleMerge}
      />
      <Divider />
      <SpreadsheetNumberFormatMenu activeStyle={s} onApplyStyle={apply} />
      <ToolBtn
        label={t("v2.spreadsheet.action.clearFormat", "Xóa định dạng")}
        icon={<Eraser className={ICON} />}
        onClick={props.onClearFormat}
      />
      <Divider />
      <ToolBtn
        label={t("v2.spreadsheet.action.toggleFilter", "Bật/tắt lọc")}
        icon={<Filter className={ICON} />}
        active={!!props.hasFilter}
        onClick={props.onToggleFilter}
      />
      <ToolBtn
        label={t("v2.spreadsheet.action.sortAsc", "Sắp xếp A → Z")}
        icon={<ArrowUpAZ className={ICON} />}
        onClick={props.onSortAsc}
      />
      <ToolBtn
        label={t("v2.spreadsheet.action.sortDesc", "Sắp xếp Z → A")}
        icon={<ArrowDownZA className={ICON} />}
        onClick={props.onSortDesc}
      />
      <SpreadsheetFreezeMenu
        freezeRow={props.freezeRow}
        freezeCol={props.freezeCol}
        onFreeze={props.onFreeze}
      />
      <Divider />
      <ToolBtn
        label={t("v2.spreadsheet.action.addRow", "Thêm dòng")}
        icon={<BetweenHorizontalEnd className={ICON} />}
        onClick={props.onAddRow}
      />
      <ToolBtn
        label={t("v2.spreadsheet.action.addCol", "Thêm cột")}
        icon={<BetweenVerticalEnd className={ICON} />}
        onClick={props.onAddCol}
      />
    </div>
  );
};
