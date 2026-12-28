import { Plus, Trash2 } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2NumberInput } from "@/v2/shared/components/atoms/v2-number-input";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import type { AssetAllocation } from "../../../domain/fixedAssets.types";
import { useAssetText } from "../../../hooks/useAssetText";
import {
  AssetAccountSelect,
  AssetBranchSelect,
  EXPENSE_PREFIXES,
} from "../../molecules/asset-selects";

/** Chia chi phí hằng tháng cho nhiều chi nhánh. Không có dòng nào là 100% chi nhánh của thẻ. */
export function AssetAllocationEditor({
  rows,
  error,
  onChange,
}: {
  rows: AssetAllocation[];
  error?: string;
  onChange: (rows: AssetAllocation[]) => void;
}) {
  const a = useAssetText();
  const patch = (index: number, next: Partial<AssetAllocation>) =>
    onChange(rows.map((r, i) => (i === index ? { ...r, ...next } : r)));
  const total = rows.reduce((sum, r) => sum + (r.percent || 0), 0);

  return (
    <div className="space-y-2" data-testid="asset-allocations">
      {rows.length === 0 && (
        <V2Text as="p" variant="body-sm" color="muted">
          {a("allocation.own")}
        </V2Text>
      )}
      {rows.map((row, index) => (
        <div
          key={index}
          className="grid grid-cols-[minmax(0,1fr)_5.5rem_2.25rem] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_5.5rem_2.25rem]"
        >
          <AssetBranchSelect
            everyBranch
            value={row.branchId || null}
            onChange={(v) => patch(index, { branchId: v ?? "" })}
          />
          <div className="order-last col-span-3 sm:order-none sm:col-span-1">
            <AssetAccountSelect
              aria-label={a("fields.expenseAccount")}
              prefixes={EXPENSE_PREFIXES}
              placeholder={a("allocation.sameAccount")}
              value={row.expenseAccountId ?? null}
              onChange={(v) => patch(index, { expenseAccountId: v })}
            />
          </div>
          <V2NumberInput
            aria-label={a("allocation.percent")}
            className="text-right"
            min={0}
            max={100}
            decimals={3}
            value={row.percent || null}
            onValueChange={(v) => patch(index, { percent: v ?? 0 })}
          />
          <V2Button
            size="icon-sm"
            variant="ghost"
            aria-label={a("allocation.remove")}
            onClick={() => onChange(rows.filter((_, i) => i !== index))}
          >
            <Trash2 className="h-4 w-4" />
          </V2Button>
        </div>
      ))}
      <div className="flex items-center justify-between gap-2">
        <V2Button
          size="sm"
          variant="outline"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() =>
            onChange([
              ...rows,
              { branchId: "", percent: Math.max(100 - total, 0) },
            ])
          }
        >
          {a("allocation.add")}
        </V2Button>
        {rows.length > 0 && (
          <V2Text as="span" variant="body-sm" className="tabular-nums">
            {a("allocation.total", { total: Math.round(total * 1000) / 1000 })}
          </V2Text>
        )}
      </div>
      {error && (
        <V2Text as="p" variant="helper" color="destructive">
          {a(`errors.${error}`)}
        </V2Text>
      )}
    </div>
  );
}
