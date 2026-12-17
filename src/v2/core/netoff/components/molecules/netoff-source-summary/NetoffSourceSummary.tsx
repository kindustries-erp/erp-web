import * as React from "react";
import {
  V2AlertBanner,
  V2AlertBannerTone,
} from "@/v2/shared/components/molecules/v2-alert-banner";
import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import "../../../netoff.locale";
import type { NetoffSource } from "../../../domain/types/netoff.types";

export interface NetoffSourceSummaryProps {
  source: NetoffSource;
}

/** Số tiền, đã cấn, còn lại của dòng tiền và cảnh báo trước khi cấn. */
export const NetoffSourceSummary: React.FC<NetoffSourceSummaryProps> = ({
  source,
}) => {
  const { t } = useV2Translation();
  const rows = (["amount", "used", "remaining"] as const).map((key) => ({
    key,
    label: t(`v2.netoff.${key}`),
    value: formatAmount(source[key]),
  }));

  return (
    <div className="flex flex-col gap-2">
      <V2DrawerRowList rows={rows} />
      {source.blockedReason && (
        <V2AlertBanner>{source.blockedReason}</V2AlertBanner>
      )}
      {source.journalPosted && (
        <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
          {t("v2.netoff.journalPosted")}
        </V2AlertBanner>
      )}
    </div>
  );
};
NetoffSourceSummary.displayName = "NetoffSourceSummary";
