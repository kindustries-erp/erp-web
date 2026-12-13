import * as React from "react";
import { V2Button, V2Spinner, V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { Checkbox } from "@/v2/shared/ui";
import { cn } from "@/v2/shared/utils/cn";
import {
  areAllVisibleSelected,
  isAllMatching,
  resolveOptionLabel,
  toggleAllMatching,
  toggleAllVisible,
  toggleValue,
} from "./V2ColumnHeaderFilter.selection";
import type { V2FilterOptionsState } from "./V2ColumnHeaderFilter.type";

const NEAR_BOTTOM_PX = 24;

interface OptionsProps {
  state: V2FilterOptionsState;
  selected: string[];
  /** Từ khóa đang nhập: có từ khóa thì "Chọn tất cả" áp cho kết quả tìm kiếm */
  search: string;
  formatOptionLabel?: (value: string) => string;
  onChange: (values: string[]) => void;
  className?: string;
}

const ROW =
  "flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted/50";

export const V2FilterOptionsList: React.FC<OptionsProps> = ({
  state,
  selected,
  search,
  formatOptionLabel,
  onChange,
  className,
}) => {
  const { t } = useV2Translation();
  const baseId = React.useId();
  const { options, status } = state;
  const allMatching = isAllMatching(selected);
  const hasSearch = search.trim() !== "";
  const blankLabel = t("v2.table.blank", "(Trống)");

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const el = event.currentTarget;
    const nearBottom =
      el.scrollTop + el.clientHeight >= el.scrollHeight - NEAR_BOTTOM_PX;
    if (nearBottom && state.hasNextPage && !state.isFetchingNextPage) {
      state.onLoadMore();
    }
  };

  if (status === "loading" && options.length === 0) {
    return (
      <div className="flex items-center justify-center gap-2 p-4 text-xs text-muted-fg">
        <V2Spinner size="sm" className="text-muted-fg shrink-0" />
        <V2Text variant="body-sm" color="muted">
          {t("v2.table.loadingOptions", "Đang tải lựa chọn...")}
        </V2Text>
      </div>
    );
  }
  if (status === "forbidden") {
    return (
      <div className="p-4 text-center">
        <V2Text variant="body-sm" color="muted">
          {t(
            "v2.table.optionsForbidden",
            "Bạn không có quyền xem gợi ý giá trị của cột này",
          )}
        </V2Text>
      </div>
    );
  }
  if (status === "error") {
    return (
      <div className="flex flex-col items-center gap-2 p-4 text-center">
        <V2Text variant="body-sm" color="destructive">
          {t("v2.common.error", "Đã xảy ra lỗi")}
        </V2Text>
        {state.onRetry && (
          <V2Button variant="outline" size="sm" onClick={state.onRetry}>
            {t("v2.table.optionsRetry", "Thử lại")}
          </V2Button>
        )}
      </div>
    );
  }
  if (options.length === 0) {
    return (
      <div className="p-4 text-center">
        <V2Text variant="body-sm" color="muted">
          {t("v2.table.noOptions", "Không có lựa chọn")}
        </V2Text>
      </div>
    );
  }

  const selectAllId = `${baseId}-select-all`;
  const toggleSelectAll = () =>
    onChange(
      hasSearch
        ? toggleAllMatching(selected, search)
        : toggleAllVisible(selected, options),
    );

  return (
    <div
      data-testid="v2-options-scroll"
      onScroll={handleScroll}
      className={cn("flex max-h-48 flex-col overflow-y-auto", className)}
    >
      <label
        htmlFor={selectAllId}
        className={ROW}
        onClick={(event) => {
          event.preventDefault();
          toggleSelectAll();
        }}
      >
        <Checkbox
          id={selectAllId}
          checked={
            hasSearch ? allMatching : areAllVisibleSelected(selected, options)
          }
          onClick={(event) => event.stopPropagation()}
          onCheckedChange={toggleSelectAll}
        />
        <V2Text as="span" variant="body-sm" weight="medium">
          {hasSearch
            ? t("v2.table.selectAllMatching", "(Chọn tất cả kết quả tìm kiếm)")
            : t("v2.table.selectAllVisible", "(Chọn tất cả đang hiển thị)")}
        </V2Text>
      </label>
      {options.map((option, index) => {
        const label = resolveOptionLabel(option, blankLabel, formatOptionLabel);
        const optionId = `${baseId}-opt-${index}`;
        const toggleOption = () =>
          onChange(toggleValue(selected, option.value));
        return (
          <label
            key={option.value}
            htmlFor={optionId}
            className={ROW}
            onClick={(event) => {
              event.preventDefault();
              toggleOption();
            }}
          >
            <Checkbox
              id={optionId}
              checked={!allMatching && selected.includes(option.value)}
              onClick={(event) => event.stopPropagation()}
              onCheckedChange={toggleOption}
            />
            <V2Text as="span" variant="body-sm" truncate title={label}>
              {label}
            </V2Text>
          </label>
        );
      })}
      {state.isFetchingNextPage && (
        <div className="flex justify-center p-2 text-muted-fg">
          <V2Spinner size="sm" className="h-3.5 w-3.5 text-muted-fg" />
        </div>
      )}
    </div>
  );
};
