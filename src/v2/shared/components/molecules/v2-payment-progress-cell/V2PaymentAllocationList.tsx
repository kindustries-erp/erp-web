import { V2Spinner, V2Stack, V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { formatDateTimeParts } from "@/v2/shared/components/atoms/v2-table-date-cell/v2TableDate";
import type {
  V2PaymentAllocationItem,
  V2PaymentAllocationListProps,
} from "./V2PaymentProgressCell.type";

function Row({
  item,
  formatMoney,
}: {
  item: V2PaymentAllocationItem;
  formatMoney: (v: number) => string;
}) {
  const date = formatDateTimeParts(item.date)?.date;
  const inner = (
    <V2Stack className="flex-row items-start justify-between gap-3">
      <V2Stack className="min-w-0 items-start">
        <V2Text
          as="span"
          variant="body-sm"
          weight="semibold"
          className={cn(item.onOpen && "text-primary")}
          truncate
        >
          {item.code || item.sourceLabel || "—"}
        </V2Text>
        <V2Text as="span" variant="caption" color="muted" truncate>
          {[date, item.meta].filter(Boolean).join(" · ")}
        </V2Text>
      </V2Stack>
      <V2Text as="span" variant="body-sm" className="shrink-0 tabular-nums">
        {formatMoney(item.amount)}
      </V2Text>
    </V2Stack>
  );
  if (!item.onOpen) return <li className="px-2 py-1.5">{inner}</li>;
  return (
    <li>
      <button
        type="button"
        className="block w-full rounded-md px-2 py-1.5 text-left hover:bg-surface-hover"
        onClick={item.onOpen}
      >
        {inner}
      </button>
    </li>
  );
}

/** Danh sách phiếu thu/chi trong popup của ô tiền; dòng có `onOpen` bấm để mở drawer phiếu. */
export function V2PaymentAllocationList({
  items,
  isLoading,
  isError,
  formatMoney = formatAmount,
  emptyText,
  showTotal = true,
}: V2PaymentAllocationListProps) {
  const { t } = useV2Translation();
  if (isLoading) {
    return (
      <V2Stack className="items-center py-4">
        <V2Spinner size="sm" />
      </V2Stack>
    );
  }
  if (isError || items.length === 0) {
    return (
      <V2Text
        as="p"
        variant="caption"
        color="muted"
        className="py-3 text-center"
      >
        {isError
          ? t("v2.paymentProgress.error", "Không tải được danh sách phiếu")
          : (emptyText ?? t("v2.paymentProgress.empty", "Chưa có phiếu nào"))}
      </V2Text>
    );
  }
  const sum = items.reduce((s, i) => s + i.amount, 0);
  return (
    <V2Stack className="gap-1">
      <ul className="max-h-[280px] overflow-y-auto">
        {items.map((item) => (
          <Row key={item.id} item={item} formatMoney={formatMoney} />
        ))}
      </ul>
      {showTotal && (
        <V2Stack className="flex-row justify-between border-t border-border px-2 pt-2">
          <V2Text as="span" variant="caption" color="muted">
            {t("v2.paymentProgress.listTotal", {
              defaultValue: "Cộng {{count}} phiếu",
              count: items.length,
            })}
          </V2Text>
          <V2Text
            as="span"
            variant="body-sm"
            weight="semibold"
            className="tabular-nums"
          >
            {formatMoney(sum)}
          </V2Text>
        </V2Stack>
      )}
    </V2Stack>
  );
}
