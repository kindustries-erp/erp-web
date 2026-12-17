import * as React from "react";
import { NetoffHistoryList } from "@/v2/core/netoff";
import { V2Text } from "@/v2/shared/components";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import "../../cashflowManagement.locale";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import { useCashflowNetoffHistoryQuery } from "../../api/queries/useCashflowNetoffQueries";
import { CashflowDrawerHint } from "./CashflowManagementDrawer.hint";
import { CashflowDrawerInvoices } from "./CashflowManagementDrawer.invoices";
import { CashflowDrawerNetoff } from "./CashflowManagementDrawer.netoff";
import type { CashflowDrawerNetoffState } from "./CashflowManagementDrawer.netoff.hook";

interface PanelProps {
  record: CashflowManagementDetail;
  canUpdate: boolean;
}

/** Tab cấn trừ: trừ công nợ thật. */
export const CashflowDrawerNetoffPanel: React.FC<
  PanelProps & {
    netoff: CashflowDrawerNetoffState;
    onGoToPartnerEdit?: () => void;
  }
> = ({ record, canUpdate, netoff, onGoToPartnerEdit }) => {
  const { t } = useV2Translation();
  const title = t("v2.cashflowManagement.netoff.title");
  return (
    <DrawerSection
      title={title}
      sectionKey="netoff"
      titleExtra={<CashflowDrawerHint hintKey="netoff.hint" section={title} />}
    >
      <CashflowDrawerNetoff
        netoff={netoff}
        canUpdate={canUpdate}
        partnerId={record.partnerId}
        onGoToPartnerEdit={onGoToPartnerEdit}
      />
    </DrawerSection>
  );
};
CashflowDrawerNetoffPanel.displayName = "CashflowDrawerNetoffPanel";

/** Tab liên kết: hóa đơn để tra cứu và phiếu garage. */
export const CashflowDrawerLinksPanel: React.FC<
  PanelProps & { canReadInvoices: boolean }
> = ({ record, canUpdate, canReadInvoices }) => {
  const { t } = useV2Translation();
  const title = t("v2.cashflowManagement.links.title");
  const linked = record.linkedInvoices.filter(
    (i) => !canReadInvoices || i.kind === "LINK",
  );
  return (
    <div className="flex flex-col gap-3">
      <DrawerSection
        title={title}
        sectionKey="links"
        count={linked.length}
        titleExtra={<CashflowDrawerHint hintKey="links.hint" section={title} />}
      >
        <CashflowDrawerInvoices
          key={record.id}
          record={record}
          canUpdate={canUpdate}
          canReadInvoices={canReadInvoices}
        />
      </DrawerSection>
      {record.linkedGarageVouchers.length > 0 && (
        <DrawerSection
          title={t("v2.cashflowManagement.drawer.garage")}
          count={record.linkedGarageVouchers.length}
        >
          {record.linkedGarageVouchers.map((v) => (
            <V2Text key={v.id} as="p">
              {[v.voucherCode, v.licensePlate, v.partnerName]
                .filter(Boolean)
                .join(" · ")}{" "}
              — {formatAmount(v.amount)}
            </V2Text>
          ))}
        </DrawerSection>
      )}
    </div>
  );
};
CashflowDrawerLinksPanel.displayName = "CashflowDrawerLinksPanel";

/** Tab lịch sử: mọi lần cấn và gỡ của dòng tiền. */
export const CashflowDrawerHistoryPanel: React.FC<{ recordId: string }> = ({
  recordId,
}) => {
  const { t } = useV2Translation();
  const history = useCashflowNetoffHistoryQuery(recordId);
  return (
    <DrawerSection title={t("v2.netoff.history.title")}>
      {history.error ? (
        <V2Text as="p" color="muted">
          {extractV2ApiError(
            history.error,
            t("v2.cashflowManagement.netoff.historyError"),
          )}
        </V2Text>
      ) : (
        <NetoffHistoryList
          items={history.data ?? []}
          loading={history.isLoading}
        />
      )}
    </DrawerSection>
  );
};
CashflowDrawerHistoryPanel.displayName = "CashflowDrawerHistoryPanel";
