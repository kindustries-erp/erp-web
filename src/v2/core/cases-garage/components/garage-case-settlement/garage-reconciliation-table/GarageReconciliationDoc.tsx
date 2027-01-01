import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";

export interface GarageReconciliationDocProps {
  code: string;
  detail?: string;
  /** Dòng phụ nằm dưới mã, không nằm cạnh. */
  stacked?: boolean;
  /** Có thì mã bấm được để mở xem chứng từ. */
  onOpen?: () => void;
  openLabel?: string;
}

/** Một chứng từ trong ô: mã bấm được và dòng phụ. */
export function GarageReconciliationDoc({
  code,
  detail,
  stacked,
  onOpen,
  openLabel,
}: GarageReconciliationDocProps) {
  return (
    <div className="flex min-h-6 flex-wrap items-center gap-x-2 gap-y-1">
      {onOpen ? (
        <V2Button
          type="button"
          size="xs"
          variant="link"
          className="h-auto min-h-11 whitespace-normal break-all p-0 text-left font-medium md:min-h-0"
          aria-label={openLabel}
          onClick={onOpen}
        >
          {code}
        </V2Button>
      ) : (
        <V2Text variant="caption" weight="medium" className="break-words">
          {code}
        </V2Text>
      )}
      {detail && (
        <V2Text
          variant="caption"
          color="muted"
          className={cn("tabular-nums", stacked && "order-last w-full")}
        >
          {detail}
        </V2Text>
      )}
    </div>
  );
}
