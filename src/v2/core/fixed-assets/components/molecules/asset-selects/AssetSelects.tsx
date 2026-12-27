import * as React from "react";
import { useChartAccountOptionsQuery } from "@/v2/core/chart-of-accounts";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import {
  useAssetBranchesQuery,
  useAssetCategoriesQuery,
} from "../../../api/fixedAssetsQueries";
import type {
  AssetCategory,
  AssetClass,
} from "../../../domain/fixedAssets.types";
import { FIRST_MONTH } from "../../../domain/fixedAssets.rules";
import { useAssetText } from "../../../hooks/useAssetText";

interface SelectProps {
  value: string | null;
  onChange: (value: string | null) => void;
  disabled?: boolean;
  "aria-label"?: string;
}

/** Chọn chi nhánh. `everyBranch`: đủ chi nhánh dù trang đang khóa một chi nhánh. */
export function AssetBranchSelect({
  everyBranch,
  onChange,
  ...props
}: SelectProps & { everyBranch?: boolean }) {
  const a = useAssetText();
  const branches = useAssetBranchesQuery(everyBranch);
  return (
    <V2Combobox
      aria-label={a("fields.branchName")}
      placeholder={a("form.pickBranch")}
      options={branches.data ?? []}
      loading={branches.isFetching}
      onValueChange={onChange}
      {...props}
    />
  );
}

/** Chọn nhóm tài sản đang dùng; `assetClass` thì chỉ hiện nhóm cùng loại. */
export function AssetCategorySelect({
  assetClass,
  onPick,
  value,
  disabled,
}: {
  assetClass?: AssetClass;
  value: string | null;
  disabled?: boolean;
  onPick: (category: AssetCategory | null) => void;
}) {
  const a = useAssetText();
  const categories = useAssetCategoriesQuery();
  const rows = (categories.data ?? []).filter(
    (c) =>
      (c.isActive || c.id === value) &&
      (!assetClass || c.assetClass === assetClass),
  );
  return (
    <V2Combobox
      aria-label={a("fields.categoryName")}
      placeholder={a("form.pickCategory")}
      options={rows.map((c) => ({
        value: c.id,
        label: c.name,
        description: `${a(`classes.${c.assetClass}`)} · ${a("form.monthsOf", { months: c.defaultMonths })}`,
      }))}
      loading={categories.isFetching}
      value={value}
      disabled={disabled}
      onValueChange={(id) => onPick(rows.find((c) => c.id === id) ?? null)}
    />
  );
}

/**
 * Chọn tài khoản gốc: hệ thống tự tách theo chi nhánh và sổ nên không cho chọn tài khoản con.
 * `prefixes` giới hạn đầu số, ví dụ tài khoản chi phí.
 */
export function AssetAccountSelect({
  prefixes,
  placeholder,
  onChange,
  ...props
}: SelectProps & { prefixes?: readonly string[]; placeholder?: string }) {
  const accounts = useChartAccountOptionsQuery();
  const options = React.useMemo(
    () =>
      (accounts.data ?? [])
        .filter(
          (acc) =>
            acc.isActive &&
            !acc.baseAccountId &&
            (!prefixes || prefixes.some((p) => acc.accountCode.startsWith(p))),
        )
        .map((acc) => ({
          value: acc.id,
          label: `${acc.accountCode} · ${acc.accountName}`,
        })),
    [accounts.data, prefixes],
  );
  return (
    <V2Combobox
      options={options}
      loading={accounts.isFetching}
      placeholder={placeholder}
      clearable
      onValueChange={onChange}
      {...props}
    />
  );
}

export const EXPENSE_PREFIXES = ["6", "8", "154", "241"] as const;

const FIRST_YEAR = Number(FIRST_MONTH.slice(0, 4));

/** Chọn tháng `YYYY-MM`, từ kỳ đầu tiên của hệ thống. */
export function AssetMonthSelect({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  const a = useAssetText();
  const [year, month] = value.split("-");
  const lastYear = Math.max(new Date().getFullYear() + 1, Number(year));
  const years = Array.from(
    { length: Math.max(lastYear - FIRST_YEAR + 1, 1) },
    (_, i) => String(FIRST_YEAR + i),
  );
  return (
    <div className="flex items-center gap-2">
      <div className="w-28">
        <V2Combobox
          aria-label={`${label}: ${a("form.month")}`}
          searchable={false}
          options={Array.from({ length: 12 }, (_, i) => ({
            value: String(i + 1).padStart(2, "0"),
            label: a("form.monthN", { month: i + 1 }),
          }))}
          value={month}
          onValueChange={(m) => m && onChange(`${year}-${m}`)}
        />
      </div>
      <div className="w-24">
        <V2Combobox
          aria-label={`${label}: ${a("form.year")}`}
          searchable={false}
          options={years.map((y) => ({ value: y, label: y }))}
          value={year}
          onValueChange={(y) => y && onChange(`${y}-${month}`)}
        />
      </div>
    </div>
  );
}
