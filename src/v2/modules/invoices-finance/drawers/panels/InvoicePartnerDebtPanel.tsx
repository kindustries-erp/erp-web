import * as React from "react";
import {
  InvoicePartnerDebtAnalysis,
  type InvoiceRow,
} from "@/v2/core/invoices";
import {
  DrawerSection,
  V2AlertBanner,
  V2Skeleton,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { usePartnerDebtQuery } from "../../api/queries/useInvoiceDrawerQueries";
import { InvoicePartnerNoTaxCode } from "./InvoicePartnerNoTaxCode";

const K = "v2.invoices.partnerDebt";

/** Phân tích công nợ của mọi hóa đơn cùng đối tác, cùng chiều; số liệu tính ở server. */
export const InvoicePartnerDebtPanel: React.FC<{
  invoice: Pick<InvoiceRow, "taxCode" | "direction">;
  onOpenMatching?: () => void;
}> = ({ invoice, onOpenMatching }) => {
  const { t } = useV2Translation();
  const { taxCode, direction } = invoice;
  const { data, error } = usePartnerDebtQuery({ taxCode, direction });
  const title = t(`${K}.title`, "Phân tích công nợ");
  if (!taxCode) return <InvoicePartnerNoTaxCode title={title} />;
  if (data)
    return (
      <InvoicePartnerDebtAnalysis
        data={data}
        direction={direction}
        onOpenMatching={onOpenMatching}
      />
    );
  return (
    <DrawerSection title={title}>
      {error ? (
        <V2AlertBanner>
          {extractV2ApiError(
            error,
            t(`${K}.loadFailed`, "Không tải được phân tích công nợ"),
          )}
        </V2AlertBanner>
      ) : (
        <V2Skeleton className="h-60 w-full" />
      )}
    </DrawerSection>
  );
};
InvoicePartnerDebtPanel.displayName = "InvoicePartnerDebtPanel";
