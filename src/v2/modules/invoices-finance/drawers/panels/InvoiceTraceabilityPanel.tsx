import * as React from "react";
import { DrawerSection } from "@/v2/shared/components";
import {
  V2DocumentTraceability,
  openV2TraceDocument,
} from "@/v2/shared/components/organisms/v2-document-traceability";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { invoiceDrawerApi } from "../../api/invoiceDrawerApi";

/** Sơ đồ chứng từ liên kết của hóa đơn, chỉ xem; bấm một chứng từ để mở. */
export const InvoiceTraceabilityPanel: React.FC<{ invoiceId: string }> = ({
  invoiceId,
}) => {
  const { t } = useV2Translation();
  return (
    <DrawerSection
      title={t("v2.invoices.linkedDocs.title", "Sơ đồ chứng từ liên kết")}
      sectionKey="traceability"
    >
      <V2DocumentTraceability
        rootId={invoiceId}
        fetchGraph={invoiceDrawerApi.traceability}
        onOpenDocument={openV2TraceDocument}
      />
    </DrawerSection>
  );
};
InvoiceTraceabilityPanel.displayName = "InvoiceTraceabilityPanel";
