import { V2CopyButton } from "@/v2/shared/components/atoms/v2-copy-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";
import type { DrawerRowConfig } from "../v2-drawer-field/DrawerField.type";

export interface V2DrawerInfoGridProps {
  /** Cùng cấu hình với `V2DrawerRowList`; `className: "col-span-2"` để một ô rộng gấp đôi */
  rows: DrawerRowConfig[];
  className?: string;
}

const isText = (value: unknown): value is string | number =>
  typeof value === "string" || typeof value === "number";

/**
 * Thông tin chung của chứng từ ở chế độ xem: nhãn nằm trên giá trị, bốn ô một hàng (màn hẹp hai ô).
 * Dùng cho section đầu cột trái, để 7 đến 8 thông tin gọn trong hai hàng.
 */
export function V2DrawerInfoGrid({ rows, className }: V2DrawerInfoGridProps) {
  return (
    <div
      data-testid="drawer-info-grid"
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-3 lg:grid-cols-4",
        className,
      )}
    >
      {rows
        .filter((row) => !row.hidden)
        .map((row) => {
          const copyText =
            row.copyText ?? (isText(row.value) ? String(row.value) : "");
          return (
            <div key={row.key} className={cn("min-w-0", row.className)}>
              <V2Text
                color="muted"
                variant="helper"
                className={cn("block select-none", row.labelClassName)}
              >
                {row.label}
              </V2Text>
              <div
                className={cn(
                  "mt-0.5 flex min-h-6 min-w-0 items-center gap-1",
                  row.valueClassName,
                )}
              >
                {isText(row.value) ? (
                  <V2Text
                    variant="body-sm"
                    weight="medium"
                    className="min-w-0 whitespace-pre-line break-words text-foreground"
                  >
                    {row.value}
                  </V2Text>
                ) : (
                  <div className="min-w-0 font-medium">{row.value}</div>
                )}
                {row.copyable && copyText && (
                  <V2CopyButton value={copyText} className="shrink-0" />
                )}
              </div>
            </div>
          );
        })}
    </div>
  );
}
