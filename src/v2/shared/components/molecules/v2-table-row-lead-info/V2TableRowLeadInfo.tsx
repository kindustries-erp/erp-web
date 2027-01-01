import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";
import type { V2TableRowLeadInfoProps } from "./V2TableRowLeadInfo.type";

/** Mục không đặt `width` giãn mạnh hơn hẳn để nhận hết phần trống */
const FLEXIBLE = "1000 1 0px";

/**
 * Khối thông tin nổi ở mép trái của dòng khi bảng đã cuộn ngang. Đặt trong ô cuối dòng (`sticky right-0`), trải
 * ngược sang trái đúng bề rộng khung cuộn. Khối rộng cố định và đứng yên, nền mờ dần ở mép phải; ẩn hiện theo
 * `data-lead-visible` trên khung cuộn (`group/lead`), không qua React. Nội dung lặp lại ô gốc nên `aria-hidden`.
 */
export function V2TableRowLeadInfo<T>({
  row,
  items,
}: V2TableRowLeadInfoProps<T>) {
  if (items.length === 0) return null;
  return (
    <div
      aria-hidden="true"
      data-testid="row-lead-info"
      className={cn(
        "pointer-events-none invisible absolute inset-y-0 right-0 w-[100cqw] opacity-0 transition-opacity duration-150 group-data-[lead-visible=true]/lead:visible group-data-[lead-visible=true]/lead:opacity-100",
        "[--lead-bg:var(--surface)] group-hover:[--lead-bg:var(--surface-hover)] group-data-[state=selected]:[--lead-bg:var(--muted)]",
      )}
    >
      {/* Phủ hết chiều cao dòng và tự vẽ đường kẻ ngang, để viền cột bên dưới không lộ ra và chạy theo khi cuộn */}
      <div className="absolute -bottom-px left-0 top-0 border-b border-[color:var(--border-light)] w-[calc(min(400px,60cqw)+44px)] bg-[linear-gradient(to_right,var(--lead-bg)_calc(100%-36px),transparent)]" />
      <div className="pointer-events-auto absolute left-2 top-1/2 flex h-7 w-[min(400px,60cqw)] -translate-y-1/2 items-center overflow-hidden rounded-xl border border-border bg-[var(--lead-bg)] px-2.5 shadow-md">
        {items.map((item, index) => {
          const text = item.value(row)?.trim() || "—";
          return (
            <V2Text
              key={item.key}
              as="span"
              variant="caption"
              truncate
              title={text}
              style={{
                flex: item.width ? `1 1 ${item.width}px` : FLEXIBLE,
              }}
              className={cn(
                "min-w-0 text-left text-xs text-foreground",
                index > 0 && "ml-2 border-l border-border pl-2",
                item.className?.(row),
              )}
            >
              {text}
            </V2Text>
          );
        })}
      </div>
    </div>
  );
}
