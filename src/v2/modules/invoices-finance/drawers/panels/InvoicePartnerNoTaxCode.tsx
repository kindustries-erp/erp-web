import * as React from "react";
import { DrawerSection, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

/** Hóa đơn không có MST đối tác nên không gom được dữ liệu theo đối tác. */
export const InvoicePartnerNoTaxCode: React.FC<{ title: string }> = ({
  title,
}) => {
  const { t } = useV2Translation();
  return (
    <DrawerSection title={title}>
      <V2Text as="p" color="muted">
        {t(
          "v2.invoices.partnerInvoices.noTaxCode",
          "Hóa đơn không có mã số thuế đối tác nên không lọc được",
        )}
      </V2Text>
    </DrawerSection>
  );
};
InvoicePartnerNoTaxCode.displayName = "InvoicePartnerNoTaxCode";
