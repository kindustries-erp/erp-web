import * as React from "react";
import { Users } from "lucide-react";
import { describePartner } from "@/v2/core/cashflow-vouchers";
import { V2AlertBanner, V2Skeleton, V2Stack } from "@/v2/shared/components";
import {
  V2DrawerLayout,
  V2DrawerMode,
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { v2MonthRange, type V2PeriodRange } from "@/v2/shared/utils/v2Period";
import { useCashflowPartnerDetailQuery } from "../../api/queries/useCashflowOverviewQueries";
import { CashflowPartnerSummary } from "./CashflowPartnerDrawer.summary";
import { CashflowPartnerVouchers } from "./CashflowPartnerDrawer.vouchers";

export interface CashflowPartnerDrawerProps {
  /** Khóa đối tượng đang xem; `null` là đóng */
  partnerKey: string | null;
  range: V2PeriodRange;
  onClose: () => void;
  onOpenVoucher: (id: string) => void;
}

/** Dòng tiền của một đối tượng: số của kỳ, 12 tháng gần nhất và từng giao dịch. */
export const CashflowPartnerDrawer: React.FC<CashflowPartnerDrawerProps> = ({
  partnerKey,
  range,
  onClose,
  onOpenVoucher,
}) => {
  const { t } = useV2Translation();
  const open = partnerKey !== null;
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [month, setMonth] = React.useState<string | null>(null);
  React.useEffect(() => setMonth(null), [partnerKey, range]);

  const { data, isError } = useCashflowPartnerDetailQuery(
    partnerKey ?? "",
    open ? range : null,
  );
  const partner = data && describePartner(data, t);
  const dates = month ? v2MonthRange(month) : range;

  return (
    <V2StandardDrawer
      id="cashflow-partner-drawer"
      open={open}
      onClose={onClose}
      mode={V2DrawerMode.VIEW}
      layout={V2DrawerLayout.ONE_COLUMN}
      size={V2DrawerSize.LG}
      enableFullscreen
      isFullscreen={isFullscreen}
      onFullscreenChange={setIsFullscreen}
      icon={<Users className="h-4 w-4" />}
      title={partner?.name ?? t("v2.cashflowVouchers.partnerFlow.name")}
      subtitle={partner?.status}
    >
      {isError ? (
        <V2AlertBanner>
          {t("v2.cashflowVouchers.partnerFlow.detailError")}
        </V2AlertBanner>
      ) : !data || partnerKey === null ? (
        <V2Stack
          className="gap-4"
          role="status"
          aria-label={t("v2.cashflowVouchers.overview.loading")}
        >
          <V2Skeleton className="h-24 w-full" />
          <V2Skeleton className="h-72 w-full" />
        </V2Stack>
      ) : (
        <V2Stack className="gap-4">
          <CashflowPartnerSummary detail={data} onSelectMonth={setMonth} />
          <CashflowPartnerVouchers
            key={`${partnerKey}|${dates.from}|${dates.to}`}
            filter={{ partnerKey, from: dates.from, to: dates.to }}
            onReset={month ? () => setMonth(null) : undefined}
            onOpenVoucher={onOpenVoucher}
          />
        </V2Stack>
      )}
    </V2StandardDrawer>
  );
};
CashflowPartnerDrawer.displayName = "CashflowPartnerDrawer";
