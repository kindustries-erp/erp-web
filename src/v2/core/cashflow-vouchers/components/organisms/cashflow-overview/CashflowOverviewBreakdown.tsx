import * as React from "react";
import {
  V2Button,
  V2Panel,
  V2RankedBarList,
  type V2RankedBarItem,
} from "@/v2/shared/components";
import { useV2ChartTheme } from "@/v2/shared/hooks/useV2ChartTheme";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { v2FlowColors } from "@/v2/shared/utils/v2ChartPalette";
import { formatMillion } from "@/v2/shared/utils/v2Million";
import {
  buildAccountItems,
  buildPurposeItems,
  buildTopPaymentItems,
} from "../../../domain/rules/cashflowOverview.rule";
import type { CashflowOverviewData } from "../../../domain/types/cashflowOverview.types";
import type { CashflowOverviewHandlers } from "./CashflowOverview.type";

type CashflowOverviewBreakdownProps = {
  data: CashflowOverviewData;
} & Pick<
  CashflowOverviewHandlers,
  "onOpenPurpose" | "onOpenAccount" | "onOpenVoucher" | "onOpenPartners"
>;

/** Bốn danh sách xếp hạng: mục đích chi, mục đích thu, số dư từng tài khoản, khoản chi lớn. */
export const CashflowOverviewBreakdown: React.FC<
  CashflowOverviewBreakdownProps
> = ({ data, onOpenPurpose, onOpenAccount, onOpenVoucher, onOpenPartners }) => {
  const { t } = useV2Translation();
  const colors = v2FlowColors(useV2ChartTheme().mode);
  const o = (key: string) => t(`v2.cashflowVouchers.overview.${key}`);
  const purposeLabel = (purpose: string | null) =>
    purpose
      ? t(`v2.cashflowVouchers.purpose.${purpose}`, purpose)
      : o("unclassified");

  const panel = (
    title: string,
    items: V2RankedBarItem[],
    color: string,
    emptyLabel = o("empty"),
    extra?: React.ReactNode,
  ) => (
    <V2Panel elevated title={title} extra={extra}>
      <V2RankedBarList
        items={items}
        color={color}
        formatValue={formatMillion}
        ariaLabel={title}
        emptyLabel={emptyLabel}
      />
    </V2Panel>
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {panel(
        o("purposeOutTitle"),
        buildPurposeItems(data.purposesOut, purposeLabel, (purpose) =>
          onOpenPurpose("OUT", purpose),
        ),
        colors.out,
      )}
      {panel(
        o("purposeInTitle"),
        buildPurposeItems(data.purposesIn, purposeLabel, (purpose) =>
          onOpenPurpose("IN", purpose),
        ),
        colors.in,
      )}
      {panel(
        o("accountsTitle"),
        buildAccountItems(data.accounts, onOpenAccount),
        colors.in,
        o("emptyAccounts"),
      )}
      {panel(
        o("topOutTitle"),
        buildTopPaymentItems(data.topOut, o("unnamed"), onOpenVoucher),
        colors.out,
        undefined,
        <V2Button
          type="button"
          variant="ghost"
          className="min-h-11 sm:min-h-8"
          onClick={onOpenPartners}
        >
          {o("viewPartners")}
        </V2Button>,
      )}
    </div>
  );
};
