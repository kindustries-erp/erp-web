import { AlertTriangle } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Icon } from "@/v2/shared/components/atoms/v2-icon";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Popover } from "@/v2/shared/components/molecules/v2-popover";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GarageCaseWarningList } from "../../garage-cases-table/garage-case-warning-cell";

export interface GarageCaseVoucherWarningBadgeProps {
  /** Mã `SUSPECT_VOUCHER_*` của phiếu; rỗng thì không hiện gì. */
  codes?: readonly string[];
}

/** Dấu cảnh báo phiếu thu chi nghi nhập sai; bấm xem lý do. Chỉ báo, không sửa phiếu. */
export function GarageCaseVoucherWarningBadge({
  codes,
}: GarageCaseVoucherWarningBadgeProps) {
  const { t } = useV2Translation();
  if (!codes?.length) return null;
  const title = t("v2.garageCaseVouchers.warning.title");
  return (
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
  );
}
