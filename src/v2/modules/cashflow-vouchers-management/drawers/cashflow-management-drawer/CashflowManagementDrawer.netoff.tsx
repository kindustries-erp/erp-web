import * as React from "react";
import { NetoffPanel } from "@/v2/core/netoff";
import { V2Button, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { navigateV2Url } from "@/v2/shared/utils/v2Url";
import "../../cashflowManagement.locale";
import { CashflowDrawerPartner } from "./CashflowManagementDrawer.partner";
import { useCashflowNetoff } from "./useCashflowNetoff";

export interface CashflowDrawerNetoffProps {
  recordId: string;
  canUpdate: boolean;
  partnerId: string | null;
  voucherType: "RECEIPT" | "PAYMENT";
}

/** Cấn trừ dòng tiền vào hóa đơn: trừ công nợ thật, khác với mục liên kết để tra cứu. */
export const CashflowDrawerNetoff: React.FC<CashflowDrawerNetoffProps> = ({
  recordId,
  canUpdate,
  partnerId,
  voucherType,
}) => {
  const { t } = useV2Translation();
  const netoff = useCashflowNetoff(recordId, canUpdate);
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
          recordId={recordId}
          voucherType={voucherType}
          canUpdate={canUpdate}
        />
      )}
      <NetoffPanel
        // Đổi đối tượng thì bỏ phiếu nháp của đối tượng cũ.
        key={partnerId ?? "none"}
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
        onAllocate={netoff.allocate}
        onReverse={netoff.reverse}
        onChangeAmount={netoff.changeAmount}
      />
    </div>
  );
};
CashflowDrawerNetoff.displayName = "CashflowDrawerNetoff";
