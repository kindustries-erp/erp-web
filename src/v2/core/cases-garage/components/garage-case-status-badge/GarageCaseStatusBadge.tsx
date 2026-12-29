import * as React from "react";
import { V2Badge, V2BadgeVariant } from "@/v2/shared/components/atoms/v2-badge";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";
import { resolveCaseStatusVariant } from "./GarageCaseStatusBadge.helper";

export interface GarageCaseStatusBadgeProps {
  /** Tên trạng thái (`statusName`). */
  status?: string | null;
  /** Rộng theo chữ, để đặt cạnh số phiếu; mặc định rộng cố định cho cột bảng. */
  compact?: boolean;
  className?: string;
}

/** Nền nhạt thay cho nền đỏ đặc mặc định để không lấn át các cột khác. */
const SOFT_DESTRUCTIVE =
  "border-rose-500/20 bg-rose-500/15 text-rose-700 shadow-none hover:bg-rose-500/15 dark:text-rose-400";

export const GarageCaseStatusBadge: React.FC<GarageCaseStatusBadgeProps> = ({
  status,
  compact,
  className,
}) => {
  const label = status?.trim();
  if (!label) return null;
  const variant = resolveCaseStatusVariant(label);

  return (
    <V2Badge
      variant={variant}
      title={label}
      className={cn(
        "w-[88px] shrink-0 justify-center text-xs font-medium",
        variant === V2BadgeVariant.DESTRUCTIVE && SOFT_DESTRUCTIVE,
        compact && "w-auto border-border px-1.5 py-0",
        className,
      )}
    >
      <V2Text
        as="span"
        color="inherit"
        truncate
        className="text-xs leading-normal"
      >
        {label}
      </V2Text>
    </V2Badge>
  );
};
