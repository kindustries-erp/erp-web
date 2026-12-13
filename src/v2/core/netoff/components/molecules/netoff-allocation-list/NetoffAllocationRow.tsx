import * as React from "react";
import { Pencil, Unlink } from "lucide-react";
import {
  V2Badge,
  V2Button,
  V2NumberInput,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { NetoffAllocationItem } from "../../../domain/types/netoff.types";
import type { NetoffAllocationListProps } from "./NetoffAllocationList.type";

interface NetoffAllocationRowProps extends Pick<
  NetoffAllocationListProps,
  "canUpdate" | "busy" | "onChangeAmount"
> {
  item: NetoffAllocationItem;
  onAskReverse: (item: NetoffAllocationItem) => void;
}

/** Một phân bổ: xem, sửa số tại chỗ hoặc xin gỡ. */
export const NetoffAllocationRow: React.FC<NetoffAllocationRowProps> = ({
  item,
  canUpdate,
  busy,
  onChangeAmount,
  onAskReverse,
}) => {
  const { t } = useV2Translation();
  const [editing, setEditing] = React.useState(false);
  const [amount, setAmount] = React.useState<number | null>(item.amount);
  const k = (key: string, v?: Record<string, unknown>) =>
    t(`v2.netoff.${key}`, v);

  const save = async () => {
    if (!amount || amount <= 0) return;
    if (amount === item.amount || (await onChangeAmount(item, amount))) {
      setEditing(false);
    }
  };

  return (
    <li className="flex flex-col gap-2 py-2">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <V2Text as="span" weight="medium">
              {item.code}
            </V2Text>
            {item.origin === "LEGACY" && (
              <V2Badge size="xs" variant="outline">
                {k("legacy")}
              </V2Badge>
            )}
          </div>
          <V2Text as="span" color="muted" truncate>
            {[item.issueDate, item.partnerName].filter(Boolean).join(" · ")}
          </V2Text>
          <V2Text as="span">
            {formatAmount(item.amount)} ·{" "}
            {k("invoiceRemaining", {
              amount: formatAmount(item.invoiceRemaining),
            })}
          </V2Text>
        </div>
        {canUpdate && !editing && (
          <div className="flex shrink-0 gap-1">
            <V2Button
              variant="ghost"
              size="sm"
              className="min-h-11 min-w-11 sm:min-h-0 sm:min-w-0"
              disabled={busy}
              aria-label={`${k("edit")} ${item.code}`}
              onClick={() => {
                setAmount(item.amount);
                setEditing(true);
              }}
            >
              <Pencil className="h-4 w-4" />
            </V2Button>
            <V2Button
              variant="ghost"
              size="sm"
              className="min-h-11 min-w-11 sm:min-h-0 sm:min-w-0"
              disabled={busy}
              aria-label={`${k("reverse")} ${item.code}`}
              onClick={() => onAskReverse(item)}
            >
              <Unlink className="h-4 w-4" />
            </V2Button>
          </div>
        )}
      </div>
      {editing && (
        <div className="flex flex-wrap items-center gap-2">
          <V2NumberInput
            className="min-w-0 flex-1 text-base sm:text-sm"
            decimals={2}
            value={amount}
            onValueChange={setAmount}
            aria-label={k("draftAmount", { code: item.code })}
          />
          <V2Button size="sm" disabled={busy} onClick={() => void save()}>
            {k("save")}
          </V2Button>
          <V2Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
            {k("cancel")}
          </V2Button>
        </div>
      )}
    </li>
  );
};
NetoffAllocationRow.displayName = "NetoffAllocationRow";
