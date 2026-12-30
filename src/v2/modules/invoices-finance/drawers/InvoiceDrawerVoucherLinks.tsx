import * as React from "react";
import { InvoiceVoucherLinks } from "@/v2/core/invoices";
import { V2Text } from "@/v2/shared/components";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { V2InfoHint } from "@/v2/shared/components/molecules/v2-info-hint";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type { InvoiceVoucherLinksState } from "./useInvoiceVoucherLinks";

export interface InvoiceDrawerVoucherLinksProps {
  links: InvoiceVoucherLinksState;
  canUpdate: boolean;
}

/** Phần Liên kết tra cứu của tab con Chứng từ liên kết: chỉ ghi nhận, không trừ công nợ. */
export const InvoiceDrawerVoucherLinks: React.FC<
  InvoiceDrawerVoucherLinksProps
> = ({ links, canUpdate }) => {
  const { t } = useV2Translation();
  const title = t("v2.invoices.voucherLinks.title");

  return (
    <DrawerSection
      title={title}
      sectionKey="links"
      count={links.error ? undefined : links.linked.length}
      titleExtra={
        <V2InfoHint
          content={t("v2.invoices.voucherLinks.hint")}
          ariaLabel={t("v2.invoices.netoff.hintLabel", { section: title })}
          title={title}
        />
      }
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
  );
};
InvoiceDrawerVoucherLinks.displayName = "InvoiceDrawerVoucherLinks";
