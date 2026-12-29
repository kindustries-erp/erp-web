import * as React from "react";
import {
  ChevronRight,
  Search,
  V2Button,
  V2Icon,
  V2Input,
  V2Text,
} from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { ColumnValueType } from "@/v2/shared/types/v2-table";
import { cn } from "@/v2/shared/utils/cn";
import { V2DateRangeSlot } from "./V2ColumnHeaderFilter.date-slot";
import { useHeaderFilterDraft } from "./V2ColumnHeaderFilter.hook";
import { V2LinkedSelectSection } from "./V2ColumnHeaderFilter.linked";
import { V2MonthSlot } from "./V2ColumnHeaderFilter.month-slot";
import { V2OperatorFilterField } from "./V2ColumnHeaderFilter.operator";
import { getOperatorGroup } from "./V2ColumnHeaderFilter.operators";
import { V2FilterOptionsList } from "./V2ColumnHeaderFilter.options";
import { V2QuickPresetDropdown } from "./V2ColumnHeaderFilter.quick";
import { V2ColumnHeaderSortBar } from "./V2ColumnHeaderFilter.sort";
import type { V2ColumnFilterCompactPanelProps } from "./V2ColumnHeaderFilter.type";

const noop = () => undefined;

interface MoreProps {
  label: string;
  /** Phần gập đang có điều kiện thì tự mở, cho tới khi người dùng bấm */
  active: boolean;
  children: React.ReactNode;
}

const MoreSection: React.FC<MoreProps> = ({ label, active, children }) => {
  const [toggled, setToggled] = React.useState<boolean | null>(null);
  const open = toggled ?? active;
  return (
    <div className="flex flex-col gap-1.5">
      <V2Button
        type="button"
        variant="ghost"
        size="sm"
        aria-expanded={open}
        onClick={() => setToggled(!open)}
        className="self-start gap-1.5 px-1 font-normal text-muted-fg max-md:h-11"
      >
        <V2Icon
          icon={ChevronRight}
          size={14}
          className={cn("transition-transform", open && "rotate-90")}
        />
        <V2Text as="span" variant="body-sm" color="inherit">
          {label}
        </V2Text>
      </V2Button>
      {open && children}
    </div>
  );
};

/**
 * Thân lọc của một cột trong drawer: chỉ hiện phần hay dùng, phần còn lại gập.
 * Cột số đưa điều kiện so sánh lên trước, cột khác đưa danh sách giá trị lên trước.
 */
export const V2ColumnFilterCompactPanel: React.FC<
  V2ColumnFilterCompactPanelProps
> = ({ showSort = false, ...props }) => {
  const { t } = useV2Translation();
  const draft = useHeaderFilterDraft({
    ...props,
    onClose: noop,
    autoCommit: true,
  });
  const group = getOperatorGroup(props.valueType);
  const isNumber = props.valueType === ColumnValueType.NUMBER;

  const sortBar = showSort && (
    <V2ColumnHeaderSortBar
      valueType={props.valueType}
      sort={props.sort}
      onSortChange={props.onSortChange}
      onClose={noop}
    />
  );

  if (props.valueType === ColumnValueType.DATE) {
    const DateSlot = props.monthOnly ? V2MonthSlot : V2DateRangeSlot;
    return (
      <div className="flex flex-col gap-2">
        {sortBar}
        <DateSlot value={props.dateRange} onChange={props.onDateRangeChange} />
      </div>
    );
  }

  const searchLabel = t("v2.table.search", "Tìm kiếm...");
  const values = (
    <div className="flex flex-col gap-1.5">
      <V2Input
        sizeVariant="sm"
        leftIcon={<V2Icon icon={Search} size={16} />}
        placeholder={searchLabel}
        title={t("v2.table.searchHint")}
        aria-label={searchLabel}
        value={draft.draftSearch}
        onChange={(event) => draft.setDraftSearch(event.target.value)}
        clearable
        onClear={() => draft.setDraftSearch("")}
      />
      <V2FilterOptionsList
        state={props.optionsState}
        selected={draft.pendingSelected}
        search={draft.draftSearch}
        formatOptionLabel={props.formatOptionLabel}
        onChange={draft.setPendingSelected}
        className="max-md:[&>label]:min-h-11"
      />
    </div>
  );
  const operator = group && group !== "date" && (
    <V2OperatorFilterField
      inline
      group={group}
      value={draft.pendingOperator}
      onChange={draft.setPendingOperator}
    />
  );

  return (
    <div className="flex flex-col gap-2">
      {sortBar}
      {props.linkedSelect && (
        <V2LinkedSelectSection
          linked={props.linkedSelect}
          selected={props.linkedSelected ?? []}
          onChange={props.onLinkedChange}
          onClose={noop}
        />
      )}
      {props.quickPresets && props.quickPresets.length > 0 && (
        <V2QuickPresetDropdown
          presets={props.quickPresets}
          operator={props.operator}
          onSelect={props.onOperatorChange}
        />
      )}
      {isNumber ? operator : values}
      {isNumber ? (
        <MoreSection
          label={t("v2.table.pickFromList", "Chọn từ danh sách")}
          active={props.selected.length > 0 || props.search !== ""}
        >
          {values}
        </MoreSection>
      ) : (
        operator && (
          <MoreSection
            label={t("v2.table.moreConditions", "Điều kiện khác")}
            active={Boolean(props.operator)}
          >
            {operator}
          </MoreSection>
        )
      )}
    </div>
  );
};
