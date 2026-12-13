import * as React from "react";
import { NetoffPanel } from "@/v2/core/netoff";
import { V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import "../../cashflowManagement.locale";
import { useCashflowNetoff } from "./useCashflowNetoff";

export interface CashflowDrawerNetoffProps {
  recordId: string;
  canUpdate: boolean;
}

/** Cấn trừ dòng tiền vào hóa đơn: trừ công nợ thật, khác với mục liên kết để tra cứu. */
export const CashflowDrawerNetoff: React.FC<CashflowDrawerNetoffProps> = ({
  recordId,
  canUpdate,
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

  return (
    <NetoffPanel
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
  );
};
CashflowDrawerNetoff.displayName = "CashflowDrawerNetoff";
