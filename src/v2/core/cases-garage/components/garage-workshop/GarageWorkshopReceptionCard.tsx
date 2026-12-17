import * as React from "react";
import { Car, ClipboardList } from "lucide-react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import {
  formatDuration,
  receptionWaitingMinutes,
  WorkshopReceptionStatus,
  type WorkshopReceptionView,
} from "../../workshop";

export interface GarageWorkshopReceptionCardProps {
  item: WorkshopReceptionView;
  now: Date;
  onOpen?: (item: WorkshopReceptionView) => void;
  className?: string;
}

const k = (key: string) => `v2.garageCases.workshop.card.${key}`;

/** Thẻ phiếu tiếp nhận chờ báo giá ở cột Tiếp nhận: biển số, khách, xe, yêu cầu, thời gian chờ. Bấm để mở phiếu. */
export const GarageWorkshopReceptionCard = React.memo(
  function GarageWorkshopReceptionCard({
    item,
    now,
    onOpen,
    className,
  }: GarageWorkshopReceptionCardProps) {
    const { t } = useV2Translation();
    const vehicle = [item.vehicleBrandName, item.vehicleModelName]
      .filter(Boolean)
      .join(" ");
    const received = item.status === WorkshopReceptionStatus.RECEIVED;
    const open = () => onOpen?.(item);

    return (
      <V2Stack
        gap="xs"
        role="button"
        tabIndex={0}
        aria-label={t(k("openReception"), {
          defaultValue: item.receptionNo,
          no: item.receptionNo,
        })}
        onClick={open}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            open();
          }
        }}
        data-testid={`workshop-reception-card-${item.id}`}
        className={cn(
          "min-h-[88px] cursor-pointer rounded-xl border border-dashed p-3 text-left outline-none",
          "bg-kanban-card border-kanban-card-border shadow-card-item",
          "transition-[border-color,box-shadow] hover:border-border hover:shadow-card-item-hover",
          "focus-visible:ring-2 focus-visible:ring-ring",
          className,
        )}
      >
        <V2Stack className="min-w-0">
          <V2Text variant="body" weight="bold" className="font-mono" truncate>
            {item.licensePlate}
          </V2Text>
          <V2Text variant="caption" color="muted" truncate>
            {item.customerName || item.receptionNo}
          </V2Text>
        </V2Stack>

        {vehicle ? (
          <V2Text
            variant="caption"
            color="muted"
            className="inline-flex items-center gap-1"
            truncate
          >
            <Car className="h-3.5 w-3.5 shrink-0" aria-hidden />
            {vehicle}
          </V2Text>
        ) : null}

        <V2Stack className="flex-row flex-wrap items-center gap-1">
          <V2Badge variant="outline" size="xs" className="gap-1">
            <ClipboardList className="h-3 w-3" aria-hidden />
            {t(k("reception"), "Phiếu tiếp nhận")}
          </V2Badge>
          <V2Badge variant={received ? "secondary" : "outline"} size="xs">
            {received
              ? t(k("receptionReceived"), "Đã nhận xe")
              : t(k("receptionDraft"), "Nháp")}
          </V2Badge>
        </V2Stack>

        {item.customerRequest ? (
          <V2Text variant="caption" color="muted" truncate={2}>
            {item.customerRequest}
          </V2Text>
        ) : null}
        <V2Text variant="caption" color="faint">
          {item.receptionNo} · {t(k("waitingQuote"), "Chờ báo giá")}{" "}
          {formatDuration(receptionWaitingMinutes(item, now), t)}
        </V2Text>
      </V2Stack>
    );
  },
);
