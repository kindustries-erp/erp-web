import { Car } from "lucide-react";
import { V2CopyButton, V2Icon, V2Stack, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { GarageCaseListItem } from "../../../cases";
import { resolveCaseStatusTextClass } from "../../garage-case-status-badge/GarageCaseStatusBadge.helper";

export interface GarageCaseLicensePlateCellProps {
  item: Pick<
    GarageCaseListItem,
    "licensePlate" | "statusName" | "chassisNumber"
  >;
}

const COPY_CLASS =
  "h-4 w-4 shrink-0 opacity-0 group-hover/plate:opacity-100 focus-visible:opacity-100";

/** Biển số xe (màu theo trạng thái, font monospace, copy khi hover) và số khung. */
export function GarageCaseLicensePlateCell({
  item,
}: GarageCaseLicensePlateCellProps) {
  const { t } = useV2Translation();
  const plate = item.licensePlate?.trim() || "";
  const chassis = item.chassisNumber?.trim() || "";

  if (!plate && !chassis) {
    return (
      <V2Text as="span" variant="caption" color="muted">
        —
      </V2Text>
    );
  }
  const statusClass = resolveCaseStatusTextClass(item.statusName);
  return (
    <V2Stack className="w-full min-w-0">
      <V2Stack className="flex-row items-center gap-1 group/plate min-w-0">
        {plate && (
          <V2Icon
            icon={Car}
            size={12}
            className={cn("shrink-0 text-muted-fg", statusClass)}
          />
        )}
        <V2Text
          as="span"
          variant="body"
          truncate
          className={cn(plate && "font-mono", plate && statusClass)}
        >
          {plate || "—"}
        </V2Text>
        {plate && (
          <V2CopyButton
            value={plate}
            label={t("v2.garageCases.cells.copyPlate", "Sao chép biển số")}
            className={COPY_CLASS}
          />
        )}
      </V2Stack>
      {chassis && (
        <V2Stack className="flex-row items-center gap-1 group/plate min-w-0">
          <V2Text
            as="span"
            variant="caption"
            color="muted"
            truncate
            className="font-mono"
          >
            {chassis}
          </V2Text>
          <V2CopyButton
            value={chassis}
            label={t("v2.garageCases.cells.copyChassis", "Sao chép số khung")}
            className={COPY_CLASS}
          />
        </V2Stack>
      )}
    </V2Stack>
  );
}
