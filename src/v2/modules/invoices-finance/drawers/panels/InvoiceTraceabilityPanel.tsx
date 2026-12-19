import * as React from "react";
import { DrawerSection } from "@/v2/shared/components";
import {
  V2DocumentTraceability,
  openErpDocument,
  type TraceabilityNode,
} from "@/v2/shared/components/organisms/v2-document-traceability";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { invoiceDrawerApi } from "../../api/invoiceDrawerApi";
import { openInvoiceDocument } from "./openInvoiceDocument";

const openNode = (node: TraceabilityNode) => {
  if (node.docType === "INVOICE") openInvoiceDocument(node.id);
  else openErpDocument(node.docType, node.id);
};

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
        onOpenDocument={openNode}
      />
    </DrawerSection>
  );
};
InvoiceTraceabilityPanel.displayName = "InvoiceTraceabilityPanel";
