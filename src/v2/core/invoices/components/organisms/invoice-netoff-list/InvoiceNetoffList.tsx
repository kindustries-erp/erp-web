import * as React from "react";
import { Unlink } from "lucide-react";
import {
  V2Badge,
  V2Button,
  V2ConfirmModal,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import "../../../locales/invoices.locale";

/** Một dòng tiền đã cấn vào hóa đơn. */
export interface InvoiceNetoffItem {
  id: string;
  sourceType: "BANK" | "CASH";
  code: string;
  transDate: string | null;
  description: string;
  amount: number;
  origin: string;
  canReverse: boolean;
}

export interface InvoiceNetoffListProps {
  items: InvoiceNetoffItem[];
  /** Phần đã cấn từ dòng tiền ngoài quyền hoặc ngoài chi nhánh đang chọn. */
  hiddenAmount?: number;
  loading?: boolean;
  error?: string | null;
  busy?: boolean;
  onReverse: (allocationId: string) => void;
}

/** Các khoản đã cấn của một hóa đơn; bỏ cấn phải xác nhận. */
export const InvoiceNetoffList: React.FC<InvoiceNetoffListProps> = ({
  items,
  hiddenAmount = 0,
  loading = false,
  error,
  busy = false,
  onReverse,
}) => {
  const { t } = useV2Translation();
  const [target, setTarget] = React.useState<InvoiceNetoffItem | null>(null);
  const k = (key: string, v?: Record<string, unknown>) =>
    t(`v2.invoices.netoff.${key}`, v);

  if (loading) return <V2Text color="muted">{k("loading")}</V2Text>;
  if (error) return <V2Text color="muted">{error}</V2Text>;

  const total = items.reduce((sum, item) => sum + item.amount, hiddenAmount);

  return (
    <div className="flex flex-col gap-2">
      <V2Text weight="medium">
        {k("total", { amount: formatAmount(total) })}
      </V2Text>
      {!items.length && <V2Text color="muted">{k("empty")}</V2Text>}
      <ul className="flex flex-col divide-y divide-border">
        {items.map((item) => (
          <li key={item.id} className="flex items-start gap-2 py-2">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <V2Text as="span" weight="medium">
                  {item.code}
                </V2Text>
                <V2Badge size="xs" variant="outline">
                  {k(item.sourceType === "CASH" ? "cash" : "bank")}
                </V2Badge>
              </div>
              <V2Text as="span" color="muted" truncate>
                {[item.transDate, item.description].filter(Boolean).join(" · ")}
              </V2Text>
              <V2Text as="span">{formatAmount(item.amount)}</V2Text>
            </div>
            {item.canReverse && (
              <V2Button
                variant="ghost"
                size="sm"
                className="min-h-11 min-w-11 shrink-0 sm:min-h-0 sm:min-w-0"
                disabled={busy}
                aria-label={`${k("reverse")} ${item.code}`}
                onClick={() => setTarget(item)}
              >
                <Unlink className="h-4 w-4" />
              </V2Button>
            )}
          </li>
        ))}
      </ul>
      {hiddenAmount > 0 && (
        <V2Text color="muted">
          {k("hidden", { amount: formatAmount(hiddenAmount) })}
        </V2Text>
      )}
      <V2ConfirmModal
        open={!!target}
        onOpenChange={(open) => !open && setTarget(null)}
        title={k("reverseTitle")}
        message={k("reverseMessage", {
          amount: formatAmount(target?.amount ?? 0),
          code: target?.code ?? "",
        })}
        confirmLabel={k("reverse")}
        cancelLabel={k("cancel")}
        variant="danger"
        className="z-[700]"
        overlayClassName="z-[699]"
        onConfirm={() => {
          if (target) onReverse(target.id);
          setTarget(null);
        }}
        onCancel={() => setTarget(null)}
      />
    </div>
  );
};
InvoiceNetoffList.displayName = "InvoiceNetoffList";
