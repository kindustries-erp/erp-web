import * as React from "react";
import { InvoiceVoucherLinks, type InvoiceRow } from "@/v2/core/invoices";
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
import type { InvoiceVoucherLinksState } from "./useInvoiceVoucherLinks";

export interface InvoiceDrawerNetoffTabProps {
  invoice: InvoiceRow;
  netoff: InvoiceNetoffState;
  links: InvoiceVoucherLinksState;
  canUpdate: boolean;
}

/** Tab Cấn trừ & liên kết: cấn trừ công nợ thật ở trên, liên kết tra cứu ở dưới. */
export const InvoiceDrawerNetoffTab: React.FC<InvoiceDrawerNetoffTabProps> = ({
  invoice,
  netoff,
  links,
  canUpdate,
}) => {
  const { t } = useV2Translation();
  const data = netoff.detail.data;
  const hint = (group: "netoff" | "voucherLinks", section: string) => (
    <V2InfoHint
      content={t(`v2.invoices.${group}.hint`)}
      ariaLabel={t("v2.invoices.netoff.hintLabel", { section })}
      title={section}
    />
  );
  const netoffTitle = t("v2.invoices.netoff.title");
  const linksTitle = t("v2.invoices.voucherLinks.title");

  return (
    <div className="flex flex-col gap-3">
      <DrawerSection
        title={netoffTitle}
        sectionKey="netoff"
        titleExtra={hint("netoff", netoffTitle)}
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
      <DrawerSection
        title={linksTitle}
        sectionKey="links"
        count={links.error ? undefined : links.linked.length}
        titleExtra={hint("voucherLinks", linksTitle)}
      >
        {links.error ? (
          <V2Text as="p" color="muted">
            {extractV2ApiError(
              links.error,
              t("v2.invoices.voucherLinks.loadError"),
            )}
          </V2Text>
        ) : (
          <InvoiceVoucherLinks
            linked={links.linked}
            suggestions={links.suggestions}
            loading={links.loading}
            canLink={canUpdate}
            busy={links.busy}
            search={links.search}
            onSearchChange={links.setSearch}
            onLink={links.link}
            onUnlink={links.unlink}
          />
        )}
      </DrawerSection>
    </div>
  );
};
InvoiceDrawerNetoffTab.displayName = "InvoiceDrawerNetoffTab";
