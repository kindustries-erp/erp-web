import * as React from "react";
import { V2Badge, V2Text } from "@/v2/shared/components";
import { formatDateTimeParts } from "@/v2/shared/components/atoms/v2-table-date-cell";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import "../../../netoff.locale";
import type { NetoffHistoryListProps } from "./NetoffHistoryList.type";

const at = (value: string) => {
  const parts = formatDateTimeParts(value);
  return parts ? [parts.time, parts.date].filter(Boolean).join(" ") : value;
};

/** Mọi lần cấn trừ của dòng tiền, kể cả đã gỡ; mới nhất trước. */
export const NetoffHistoryList: React.FC<NetoffHistoryListProps> = ({
  items,
  loading,
}) => {
  const { t } = useV2Translation();
  const k = (key: string, v?: Record<string, unknown>) =>
    t(`v2.netoff.history.${key}`, v);

  if (loading || !items.length) {
    return (
      <V2Text as="p" color="muted">
        {loading ? t("v2.netoff.loading") : k("empty")}
      </V2Text>
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-border">
      {items.map((item) => (
        <li key={item.id} className="flex flex-col gap-0.5 py-2">
          <div className="flex flex-wrap items-center gap-2">
            <V2Text as="span" weight="medium">
              {item.code}
            </V2Text>
            <V2Text as="span">{formatAmount(item.amount)}</V2Text>
            {item.origin === "LEGACY" && (
              <V2Badge size="xs" variant="outline">
                {t("v2.netoff.legacy")}
              </V2Badge>
            )}
            {item.reversedAt && (
              <V2Badge size="xs" variant="secondary">
                {k("reversed")}
              </V2Badge>
            )}
          </div>
          <V2Text as="span" color="muted">
            {k("created", {
              by: item.createdBy ?? "—",
              at: at(item.createdAt),
            })}
          </V2Text>
          {item.batchFileName && (
            <V2Text as="span" color="muted">
              {k("batch", { file: item.batchFileName })}
            </V2Text>
          )}
          {item.reversedAt && (
            <V2Text as="span" color="muted">
              {k("removed", {
                by: item.reversedBy ?? "—",
                at: at(item.reversedAt),
              })}
            </V2Text>
          )}
          {item.reverseReason && (
            <V2Text as="span" color="muted">
              {k("reason", { reason: item.reverseReason })}
            </V2Text>
          )}
        </li>
      ))}
    </ul>
  );
};
NetoffHistoryList.displayName = "NetoffHistoryList";
