import type { GarageCaseCompareViewProps } from "./GarageCaseCompare.type";
import { GarageCaseCompareHeader } from "./GarageCaseCompareHeader";
import { GarageCaseCompareMatrix } from "./GarageCaseCompareMatrix";

const COMPARE_COLUMN_COUNT = 3;

/** Bảng ma trận đối chiếu 4 cột: Cột 1 Chỉ tiêu, 3 cột còn lại tương ứng 3 phiếu dịch vụ. */
export function GarageCaseCompareView({
  slots,
  onOpenDetail,
  compact = false,
}: GarageCaseCompareViewProps) {
  const columns = Array.from(
    { length: COMPARE_COLUMN_COUNT },
    (_, index) => slots[index],
  );

  return (
    <div
      data-testid="garage-case-compare-grid"
      className={
        compact
          ? "min-h-0 flex-1 overflow-auto rounded-xl border border-border bg-surface"
          : "overflow-x-auto rounded-xl border border-border bg-surface shadow-xs"
      }
    >
      <div className={compact ? "min-w-[540px]" : "min-w-[780px]"}>
        <GarageCaseCompareHeader
          columns={columns}
          selectedCount={slots.length}
          onOpenDetail={onOpenDetail}
          compact={compact}
        />
        <GarageCaseCompareMatrix columns={columns} compact={compact} />
      </div>
    </div>
  );
}
