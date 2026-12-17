import { AlertTriangle } from "lucide-react";
import {
  V2Button,
  V2Icon,
  V2Popover,
  V2Stack,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseListItem } from "../../../cases";
import { formatGarageMoney } from "../../../cases";
import { GarageCaseWarningList } from "./GarageCaseWarningList";

export interface GarageCaseWarningCellProps {
  item: Pick<
    GarageCaseListItem,
    "dataWarnings" | "overCollectedAmount" | "overPaidAmount"
  >;
}

/** Số cảnh báo dữ liệu (bấm xem giải thích), cùng thu dư và chi dư của phiếu. */
export function GarageCaseWarningCell({ item }: GarageCaseWarningCellProps) {
  const { t } = useV2Translation();
  const codes = item.dataWarnings ?? [];
  const excess = [
    {
      key: "overCollected",
      label: t("v2.garageCases.warningFilter.overCollected", "Thu dư"),
      value: item.overCollectedAmount ?? 0,
      tone: "text-warning",
    },
    {
      key: "overPaid",
      label: t("v2.garageCases.warningFilter.overPaid", "Chi dư"),
      value: item.overPaidAmount ?? 0,
      tone: "text-destructive",
    },
  ].filter((entry) => entry.value > 0);

  if (!codes.length && !excess.length) {
    return (
      <V2Text as="span" variant="caption" color="muted">
        —
      </V2Text>
    );
  }

  const title = t("v2.garageCases.columns.dataWarnings", "Cảnh báo");
  return (
    <V2Stack className="min-w-0 items-start gap-0.5">
      {codes.length > 0 && (
        <V2Popover
          title={title}
          align="start"
          className="w-[300px] max-w-[calc(100vw-32px)] p-3"
          content={<GarageCaseWarningList codes={codes} />}
          trigger={
            <V2Button
              type="button"
              variant="ghost"
              size="xs"
              aria-label={`${title}: ${codes.length}`}
              className="h-auto gap-1 px-1 py-0.5 text-warning"
              onClick={(event) => event.stopPropagation()}
            >
              <V2Icon icon={AlertTriangle} size={12} />
              <V2Text as="span" variant="caption" weight="semibold">
                {codes.length}
              </V2Text>
            </V2Button>
          }
        />
      )}
      {excess.map((entry) => (
        <V2Text
          key={entry.key}
          as="span"
          variant="caption"
          className={`${entry.tone} tabular-nums whitespace-nowrap`}
        >
          {`${entry.label} ${formatGarageMoney(entry.value)}`}
        </V2Text>
      ))}
    </V2Stack>
  );
}
