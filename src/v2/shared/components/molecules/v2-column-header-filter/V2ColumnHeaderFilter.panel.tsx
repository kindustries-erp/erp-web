import * as React from "react";
import {
  Search,
  V2Button,
  V2Icon,
  V2Input,
  V2Text,
} from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { ColumnValueType } from "@/v2/shared/types/v2-table";
import { V2DateRangeSlot } from "./V2ColumnHeaderFilter.date-slot";
import { useHeaderFilterDraft } from "./V2ColumnHeaderFilter.hook";
import { V2MonthSlot } from "./V2ColumnHeaderFilter.month-slot";
import { V2OperatorFilterField } from "./V2ColumnHeaderFilter.operator";
import { getOperatorGroup } from "./V2ColumnHeaderFilter.operators";
import { V2FilterOptionsList } from "./V2ColumnHeaderFilter.options";
import { V2LinkedSelectSection } from "./V2ColumnHeaderFilter.linked";
import { V2QuickPresetDropdown } from "./V2ColumnHeaderFilter.quick";
import { V2ColumnHeaderSortBar } from "./V2ColumnHeaderFilter.sort";
import type { V2ColumnHeaderFilterPanelProps } from "./V2ColumnHeaderFilter.type";

export const V2ColumnHeaderFilterPanel: React.FC<
  V2ColumnHeaderFilterPanelProps
> = (props) => {
  const { t } = useV2Translation();
  const { sort, onSortChange, onClose } = props;
  const draft = useHeaderFilterDraft(props);
  const isDate = props.valueType === ColumnValueType.DATE;
  const group = getOperatorGroup(props.valueType);

  const sortSection = (
    <V2ColumnHeaderSortBar
      valueType={props.valueType}
      sort={sort}
      onSortChange={onSortChange}
      onHideColumn={props.onHideColumn}
      onClose={onClose}
    />
  );

  if (isDate) {
    return (
      <div className="flex flex-col">
        {sortSection}
        <div className="p-2.5">
          {props.monthOnly ? (
            <V2MonthSlot
              value={props.dateRange}
              onChange={props.onDateRangeChange}
              onPicked={props.autoCommit ? undefined : onClose}
            />
          ) : (
            <V2DateRangeSlot
              value={props.dateRange}
              onChange={props.onDateRangeChange}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col"
      onKeyDown={(event) => {
        if (
          !props.autoCommit &&
          event.key === "Enter" &&
          event.target instanceof HTMLInputElement
        ) {
          event.preventDefault();
          draft.apply();
        }
      }}
    >
      {sortSection}
      {props.linkedSelect && (
        <V2LinkedSelectSection
          linked={props.linkedSelect}
          selected={props.linkedSelected ?? []}
          onChange={props.onLinkedChange}
          onClose={onClose}
        />
      )}
      {props.quickPresets && props.quickPresets.length > 0 && (
        <V2QuickPresetDropdown
          presets={props.quickPresets}
          operator={props.operator}
          onSelect={(filter) => {
            props.onOperatorChange(filter);
            onClose();
          }}
        />
      )}
      <div className="border-b border-border-light p-2.5">
        <V2Input
          ref={props.searchInputRef}
          sizeVariant="sm"
          leftIcon={<V2Icon icon={Search} size={16} />}
          placeholder={t("v2.table.search", "Tìm kiếm...")}
          title={t("v2.table.searchHint")}
          aria-label={t("v2.table.search", "Tìm kiếm...")}
          value={draft.draftSearch}
          onChange={(event) => draft.setDraftSearch(event.target.value)}
          clearable
          onClear={() => draft.setDraftSearch("")}
        />
      </div>
      <div className="p-2.5">
        <V2FilterOptionsList
          state={props.optionsState}
          selected={draft.pendingSelected}
          search={draft.draftSearch}
          formatOptionLabel={props.formatOptionLabel}
          onChange={draft.setPendingSelected}
        />
      </div>
      {group && group !== "date" && (
        <div className="border-t border-border-light p-2.5">
          <V2OperatorFilterField
            group={group}
            value={draft.pendingOperator}
            onChange={draft.setPendingOperator}
          />
        </div>
      )}
      <div className="flex items-center justify-between rounded-b-xl border-t border-border-light bg-muted/20 p-2.5">
        <V2Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs font-medium text-muted-fg hover:bg-muted/50 hover:text-foreground"
          onClick={draft.clear}
        >
          <V2Text as="span" variant="body-sm" color="inherit">
            {t("v2.table.clearFilter", "Xóa bộ lọc")}
          </V2Text>
        </V2Button>
        {!props.autoCommit && (
          <V2Button
            variant="primary"
            size="sm"
            className="h-7 px-3 text-xs font-medium"
            onClick={draft.apply}
          >
            <V2Text
              as="span"
              variant="body-sm"
              color="inherit"
              className="text-primary-fg font-medium"
            >
              {t("v2.table.apply", "Áp dụng")}
            </V2Text>
          </V2Button>
        )}
      </div>
    </div>
  );
};
