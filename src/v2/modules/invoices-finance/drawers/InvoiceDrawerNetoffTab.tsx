import * as React from "react";
import type { InvoiceRow } from "@/v2/core/invoices";
import { NetoffPanel } from "@/v2/core/netoff";
import { V2Text } from "@/v2/shared/components";
import { V2AlertBanner } from "@/v2/shared/components/molecules/v2-alert-banner";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { V2InfoHint } from "@/v2/shared/components/molecules/v2-info-hint";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { InvoiceNetoffRedirect } from "./cash-transfer/InvoiceNetoffRedirect";
import type { InvoiceNetoffState } from "./useInvoiceNetoff";

export interface InvoiceDrawerNetoffTabProps {
  invoice: InvoiceRow;
  netoff: InvoiceNetoffState;
  canUpdate: boolean;
}

/** Phần Cấn trừ của tab con Chứng từ liên kết: trừ công nợ thật. */
export const InvoiceDrawerNetoffTab: React.FC<InvoiceDrawerNetoffTabProps> = ({
  invoice,
  netoff,
  canUpdate,
}) => {
  const { t } = useV2Translation();
  const data = netoff.detail.data;
  const title = t("v2.invoices.netoff.title");

  return (
    <DrawerSection
      title={title}
      sectionKey="netoff"
      titleExtra={
        <V2InfoHint
          content={t("v2.invoices.netoff.hint")}
          ariaLabel={t("v2.invoices.netoff.hintLabel", { section: title })}
          title={title}
        />
      }
    >
      {!data ? (
        <V2Text as="p" color="muted">
          {netoff.detail.error
            ? extractV2ApiError(
                netoff.detail.error,
                t("v2.invoices.netoff.loadError"),
              )
            : t("v2.invoices.netoff.loading")}
        </V2Text>
      ) : (
        <div className="flex flex-col gap-3">
          {data.hiddenAmount > 0 && (
            <V2AlertBanner>
              {t("v2.invoices.netoff.hidden", {
                amount: formatAmount(data.hiddenAmount),
              })}
            </V2AlertBanner>
          )}
          <InvoiceNetoffRedirect
            invoice={invoice}
            items={data.items}
            canUpdate={canUpdate}
          />
          <NetoffPanel
            perspective="target"
            draft={netoff.draft}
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
      )}
    </DrawerSection>
  );
};
InvoiceDrawerNetoffTab.displayName = "InvoiceDrawerNetoffTab";
