import { Car, FileClock } from "lucide-react";
import {
  V2CopyButton,
  V2Icon,
  V2Stack,
  V2TableText,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseListItem } from "../../../cases";

export interface GarageCaseCodeCellProps {
  item: Pick<
    GarageCaseListItem,
    "caseCode" | "licensePlate" | "status" | "statusName"
  >;
  onOpenDetail: () => void;
}

/** Số chứng từ (bấm chữ hoặc icon để mở chi tiết, copy khi hover) và biển số xe. */
export function GarageCaseCodeCell({
  item,
  onOpenDetail,
}: GarageCaseCodeCellProps) {
  const { t } = useV2Translation();
  const plate = item.licensePlate?.trim();
  return (
    <V2Stack className="w-full min-w-0">
      <V2Stack className="flex-row items-center gap-1 min-w-0">
        <V2TableText
          text={item.caseCode || "—"}
          enableCopy={!!item.caseCode}
          onTextClick={onOpenDetail}
          onDetailClick={onOpenDetail}
          className="min-w-0"
        />
        {item.status === "QUOTED" && (
          <V2Icon
            icon={FileClock}
            size={12}
            className="shrink-0 text-muted-fg"
            aria-label={item.statusName ?? undefined}
          />
        )}
      </V2Stack>
      {plate && (
        <V2Stack className="flex-row items-center gap-1 group/plate min-w-0">
          <V2Icon icon={Car} size={10} className="shrink-0 text-muted-fg" />
          <V2Text
            as="span"
            variant="caption"
            color="muted"
            truncate
            className="font-mono"
          >
            {plate}
          </V2Text>
          <V2CopyButton
            value={plate}
            label={t("v2.garageCases.cells.copyPlate", "Sao chép biển số")}
            className="h-4 w-4 opacity-0 group-hover/plate:opacity-100 focus-visible:opacity-100"
          />
        </V2Stack>
      )}
    </V2Stack>
  );
}
