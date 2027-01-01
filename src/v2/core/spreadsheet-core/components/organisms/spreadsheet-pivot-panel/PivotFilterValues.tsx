import * as React from "react";
import type { PivotSource } from "../../../model";
import { V2Input, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { Checkbox } from "@/v2/shared/ui";
import { filterOptions, type PivotAnyField } from "./pivotPanel.helper";

/** Số giá trị hiện trong danh sách; còn lại tìm bằng ô tìm. */
const MAX_SHOWN = 200;
const SEARCH_FROM = 8;

export interface PivotFilterValuesProps {
  field: PivotAnyField;
  source: PivotSource;
  onChange: (excluded: string[]) => void;
}

/** Danh sách giá trị của một cột lọc; bỏ tích là không tính vào pivot. */
export const PivotFilterValues: React.FC<PivotFilterValuesProps> = ({
  field,
  source,
  onChange,
}) => {
  const { t } = useV2Translation();
  const [search, setSearch] = React.useState("");
  const options = React.useMemo(
    () => filterOptions(field, source),
    [field, source],
  );
  const excluded = new Set(field.excluded ?? []);
  const kept = options.filter((o) => !excluded.has(o.key)).length;
  const found = options.filter((o) =>
    o.label.toLowerCase().includes(search.toLowerCase()),
  );
  const row = (
    id: string,
    label: string,
    checked: boolean | "indeterminate",
    onToggle: () => void,
  ) => (
    <V2Text
      key={id}
      as="label"
      className="flex min-h-7 cursor-pointer items-center gap-2 text-xs"
    >
      <Checkbox checked={checked} onCheckedChange={onToggle} />
      <V2Text as="span" color="inherit" truncate className="text-xs">
        {label}
      </V2Text>
    </V2Text>
  );

  return (
    <div className="border-t border-border px-2 py-1">
      {options.length > SEARCH_FROM && (
        <V2Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("v2.spreadsheet.filter.searchValues")}
          className="my-1 h-7 text-xs"
        />
      )}
      <div className="max-h-44 overflow-y-auto">
        {!search &&
          row(
            "all",
            t("v2.spreadsheet.pivot.allValues", {
              kept,
              total: options.length,
            }),
            kept === options.length ? true : kept ? "indeterminate" : false,
            () =>
              onChange(
                kept === options.length ? options.map((o) => o.key) : [],
              ),
          )}
        {found
          .slice(0, MAX_SHOWN)
          .map((o) =>
            row(
              `v:${o.key}`,
              o.label || t("v2.spreadsheet.pivot.blank"),
              !excluded.has(o.key),
              () =>
                onChange(
                  excluded.has(o.key)
                    ? [...excluded].filter((k) => k !== o.key)
                    : [...excluded, o.key],
                ),
            ),
          )}
        {found.length > MAX_SHOWN && (
          <V2Text variant="caption" color="muted">
            {t("v2.spreadsheet.filter.moreValues", {
              count: found.length - MAX_SHOWN,
            })}
          </V2Text>
        )}
      </div>
    </div>
  );
};
PivotFilterValues.displayName = "PivotFilterValues";
