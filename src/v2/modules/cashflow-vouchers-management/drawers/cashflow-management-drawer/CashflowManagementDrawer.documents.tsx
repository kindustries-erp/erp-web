import * as React from "react";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import {
  V2DocumentTraceability,
  openV2TraceDocument,
} from "@/v2/shared/components/organisms/v2-document-traceability";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../cashflowManagement.locale";
import { cashflowManagementApi } from "../../api/cashflowManagementApi";

/** Tab chứng từ liên kết: sơ đồ chỉ xem, bấm một chứng từ để mở. Gắn và gỡ làm ở tab cấn trừ. */
export const CashflowDrawerDocumentsPanel: React.FC<{ recordId: string }> = ({
  recordId,
}) => {
  const { t } = useV2Translation();
  return (
    <DrawerSection
      title={t("v2.cashflowManagement.drawer.graphTitle")}
      sectionKey="traceability"
    >
      <V2DocumentTraceability
        rootId={recordId}
        fetchGraph={cashflowManagementApi.traceabilityGraph}
        onOpenDocument={openV2TraceDocument}
      />
    </DrawerSection>
  );
};
CashflowDrawerDocumentsPanel.displayName = "CashflowDrawerDocumentsPanel";
