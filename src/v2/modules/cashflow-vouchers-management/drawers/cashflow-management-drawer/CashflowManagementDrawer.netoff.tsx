import * as React from "react";
import { NetoffPanel } from "@/v2/core/netoff";
import { V2Button, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { navigateV2Url } from "@/v2/shared/utils/v2Url";
import "../../cashflowManagement.locale";
import type { CashflowDrawerNetoffState } from "./CashflowManagementDrawer.netoff.hook";
import { CashflowDrawerPartner } from "./CashflowManagementDrawer.partner";

export interface CashflowDrawerNetoffProps {
  netoff: CashflowDrawerNetoffState;
  canUpdate: boolean;
  partnerId: string | null;
}

/** Cấn trừ dòng tiền vào hóa đơn: trừ công nợ thật, khác với mục liên kết để tra cứu. */
export const CashflowDrawerNetoff: React.FC<CashflowDrawerNetoffProps> = ({
  netoff,
  canUpdate,
  partnerId,
}) => {
  const { t } = useV2Translation();
  const data = netoff.detail.data;

  if (!data) {
    return (
      <V2Text as="p" color="muted">
        {netoff.detail.error
          ? extractV2ApiError(
              netoff.detail.error,
              t("v2.cashflowManagement.netoff.loadError"),
            )
          : t("v2.cashflowManagement.netoff.loading")}
      </V2Text>
    );
  }

  const overview = netoff.partner?.overview;
  const debtLink = (
    <V2Button
      variant="link"
      size="sm"
      className="min-h-11 self-start px-0 sm:min-h-0"
      onClick={() => navigateV2Url("/invoice-debts")}
    >
      {t("v2.cashflowManagement.netoff.openDebts")}
    </V2Button>
  );

  return (
    <div className="flex flex-col gap-3">
      {!partnerId && (
        <CashflowDrawerPartner
          direction={netoff.direction}
          canUpdate={canUpdate}
          value={netoff.partnerPick.value}
          label={netoff.partnerPick.label}
          onChange={netoff.pickPartner}
        />
      )}
      <NetoffPanel
        draft={netoff.draft}
        partner={
          overview
            ? {
                overview,
                proposal: netoff.partner?.proposal ?? [],
                debtLink,
              }
            : undefined
        }
        source={data.source}
        items={data.items}
        candidates={netoff.candidates}
        loadingCandidates={netoff.loadingCandidates}
        search={netoff.search}
        onSearchChange={netoff.setSearch}
        canUpdate={canUpdate}
        busy={netoff.busy}
        onReverse={netoff.reverse}
        onChangeAmount={netoff.changeAmount}
      />
    </div>
  );
};
CashflowDrawerNetoff.displayName = "CashflowDrawerNetoff";
