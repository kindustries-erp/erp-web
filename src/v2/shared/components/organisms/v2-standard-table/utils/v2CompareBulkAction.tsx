import { Columns3 } from "lucide-react";
import type { V2DropdownGroup } from "@/v2/shared/components/molecules/v2-dropdown";

export const MIN_COMPARE_ITEMS = 2;
export const MAX_COMPARE_ITEMS = 3;

export interface BuildCompareBulkActionOptions {
  groupLabel: string;
  actionLabel: string;
  needMinLabel: string;
  exceedMaxLabel: string;
  selectedCount: number;
  onCompare: () => void;
}

/** Tạo nhóm `bulkActions` chuẩn V2 cho hành động so sánh 2–3 phiếu đã chọn. */
export function buildV2CompareBulkActions({
  groupLabel,
  actionLabel,
  needMinLabel,
  exceedMaxLabel,
  selectedCount,
  onCompare,
}: BuildCompareBulkActionOptions): V2DropdownGroup[] {
  const tooFew = selectedCount < MIN_COMPARE_ITEMS;
  const tooMany = selectedCount > MAX_COMPARE_ITEMS;
  const disabledReason = tooFew
    ? needMinLabel
    : tooMany
      ? exceedMaxLabel
      : undefined;

  return [
    {
      groupLabel,
      items: [
        {
          key: "compare-selected",
          label: actionLabel,
          icon: <Columns3 className="h-3.5 w-3.5" />,
          disabled: tooFew || tooMany,
          disabledReason,
          onClick: onCompare,
        },
      ],
    },
  ];
}
