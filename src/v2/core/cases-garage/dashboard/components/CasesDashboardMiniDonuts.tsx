import { formatNumber } from "@/v2/shared/utils/v2TableFormat";

export interface MiniDonutSlice {
  key: string;
  vehicles: number;
}

const CLASS_COLORS: Record<string, string> = {
  SUA_CHUA_CHUNG: "text-emerald-500",
  KY_GUI_NOI_BO: "text-amber-500",
  OJ_NGOAI: "text-violet-500",
  KHAC: "text-teal-500",
};

/** Mini donut SVG hiển thị tỷ lệ % thu tiền. */
export function CollectionRateRing({ rate }: { rate: number }) {
  const clamped = Math.max(0, Math.min(100, rate));
  const r = 16;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;

  return (
    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
      <svg className="h-11 w-11 -rotate-90" viewBox="0 0 40 40">
        <circle
          cx="20"
          cy="20"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          className="text-muted/40"
        />
        <circle
          cx="20"
          cy="20"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="text-emerald-500"
        />
      </svg>
      <span className="absolute text-[10px] font-semibold">
        {Math.round(clamped)}%
      </span>
    </div>
  );
}

/** Mini donut SVG hiển thị cơ cấu 4 phân loại xe trong kỳ (giống V1). */
export function ClassificationMiniDonut({
  slices,
  total,
}: {
  slices: MiniDonutSlice[];
  total: number;
}) {
  const r = 16;
  const c = 2 * Math.PI * r;
  const sum = slices.reduce((acc, s) => acc + s.vehicles, 0);
  let accOffset = 0;

  return (
    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
      <svg className="h-11 w-11 -rotate-90" viewBox="0 0 40 40">
        <circle
          cx="20"
          cy="20"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          className="text-muted/40"
        />
        {sum > 0
          ? slices.map((s) => {
              if (s.vehicles <= 0) return null;
              const len = (s.vehicles / sum) * c;
              const dashOffset = -accOffset;
              accOffset += len;
              return (
                <circle
                  key={s.key}
                  cx="20"
                  cy="20"
                  r={r}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeDasharray={`${len} ${c - len}`}
                  strokeDashoffset={dashOffset}
                  className={CLASS_COLORS[s.key] ?? "text-muted-foreground"}
                />
              );
            })
          : null}
      </svg>
      <span className="absolute text-[10px] font-semibold">
        {formatNumber(total)}
      </span>
    </div>
  );
}
