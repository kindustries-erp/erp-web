import { V2Text } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import { formatGarageMoney } from "../../../cases";

export type GarageCaseAmountTone =
  | "default"
  | "positive"
  | "negative"
  | "pending";

export interface GarageCaseAmountTextProps {
  /** Null là chưa có số (ví dụ phiếu chưa hoàn thành). */
  value: number | null | undefined;
  tone?: GarageCaseAmountTone;
  /** Hiện gạch ngang khi bằng 0. */
  hideZero?: boolean;
}

const TONES: Record<GarageCaseAmountTone, string> = {
  default: "text-foreground",
  positive: "text-success",
  negative: "text-destructive",
  pending: "text-warning",
};

export function GarageCaseAmountText({
  value,
  tone = "default",
  hideZero = false,
}: GarageCaseAmountTextProps) {
  const empty = value === null || value === undefined || (hideZero && !value);
  return (
    <V2Text
      as="span"
      variant="caption"
      color="inherit"
      weight={empty ? undefined : "semibold"}
      className={cn(
        "block w-full truncate text-right tabular-nums",
        empty ? "text-muted-fg" : TONES[tone],
      )}
    >
      {empty ? "—" : formatGarageMoney(value)}
    </V2Text>
  );
}
