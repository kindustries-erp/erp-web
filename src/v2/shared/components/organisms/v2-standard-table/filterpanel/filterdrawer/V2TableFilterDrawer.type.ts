import type * as React from "react";
import type { V2ColumnToggleProps } from "@/v2/shared/components/molecules/v2-column-toggle";
import type {
  V2FilterGroupItem,
  V2ViewModeItem,
} from "@/v2/shared/components/molecules/v2-view-mode-combobox";
import type { V2FilterPreset } from "../../toolbar/V2StandardTable.toolbar.type";
import type { V2HeaderFilters } from "../../hooks/V2StandardTable.filter.hook";
import type { V2FilterPresetDraft } from "../../hooks/V2StandardTable.filterpresets.hook";
import type { V2TableState } from "../../hooks/V2StandardTable.state.hook";
import type { V2ViewSubmitInput } from "../../hooks/V2StandardTable.views.hook";
import type { V2Column } from "../../V2StandardTable.type";
import type { V2LeadInfoEditor } from "../../leadinfo/V2StandardTable.leadinfo.hook";
import type { V2FilterPanelController } from "../V2StandardTable.filterpanel.hook";
import type { V2FilterPins } from "../V2StandardTable.pinnedfilters.hook";
import type { V2FilterDrawerTab } from "./V2TableFilterDrawer.ui.hook";

/** Phần preset của bảng đưa vào drawer: chọn, bỏ chọn, tạo, sửa, xóa */
export interface V2TableFilterDrawerPresets {
  presets: V2FilterPreset[];
  activeKey?: string;
  onSelect: (key: string) => void;
  onClearActive: () => void;
  onCreate?: () => void;
  onEdit?: (key: string) => void;
  onDelete?: (key: string) => void;
}

/** Danh sách chế độ xem truyền vào tab Chế độ xem của drawer */
export interface V2TableFilterDrawerViewModes {
  items: V2ViewModeItem[];
  activeKey?: string;
  onSelect: (key: string) => void;
  onEdit?: (key: string) => void;
  onDelete?: (key: string) => void;
}

export interface V2TableFilterDrawerProps<T> {
  panel: V2FilterPanelController<T>;
  columns: V2Column<T>[];
  state: V2TableState;
  filters: V2HeaderFilters;
  extraContent?: React.ReactNode;
  /** Có thì mỗi dòng lọc có nút ghim; bấm là lưu ngay, không chờ Áp dụng */
  pins?: V2FilterPins;
  /** Có thì tab Chế độ xem có mục Thông tin nổi bên trái; chọn là lưu ngay */
  leadInfo?: V2LeadInfoEditor;
  /** Undefined khi bảng không bật bộ lọc đã lưu: không hiện tab Bộ lọc đã lưu */
  presets?: V2TableFilterDrawerPresets;
  /** Có thì thêm tab Hiển thị cột vào chung drawer */
  columnToggle?: V2ColumnToggleProps;
  /** Tab yêu cầu mở từ bên ngoài (ví dụ mở thẳng tab Hiển thị cột từ menu Cài đặt bảng) */
  requestedTab?: V2FilterDrawerTab;
  /** Chế độ tạo nhanh ngay trong drawer */
  inlineCreateMode?: "filter" | "view" | null;
  onInlineCreateModeChange?: (mode: "filter" | "view" | null) => void;
  filterCreate?: {
    onSubmit: (draft: V2FilterPresetDraft) => void;
    isNameTaken: (name: string) => boolean;
    groupOptions?: V2FilterGroupItem[];
    defaultGroupKey?: string;
  };
  viewCreate?: {
    onSubmit: (input: V2ViewSubmitInput) => void;
    onCreate?: () => void;
    isNameTaken: (name: string) => boolean;
    groupOptions?: V2FilterGroupItem[];
    defaultFilterKey?: string;
  };
  viewModes?: V2TableFilterDrawerViewModes;
}
