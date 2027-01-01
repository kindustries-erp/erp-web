import * as React from "react";
import {
  V2DocumentTraceability,
  openV2TraceDocument,
} from "@/v2/shared/components/organisms/v2-document-traceability";
import { invoiceDrawerApi } from "../../api/invoiceDrawerApi";

/** Phần màn hình còn lại dưới đầu drawer, khối hai bên và hai hàng tab: xem trọn sơ đồ mà không cuộn. */
const DIAGRAM_HEIGHT = "h-[clamp(320px,calc(100vh-580px),720px)]";

/** Sơ đồ chứng từ liên kết của hóa đơn, chỉ xem; bấm một chứng từ để mở. */
export const InvoiceTraceabilityPanel: React.FC<{ invoiceId: string }> = ({
  invoiceId,
}) => (
  <V2DocumentTraceability
    rootId={invoiceId}
    fetchGraph={invoiceDrawerApi.traceability}
    onOpenDocument={openV2TraceDocument}
    heightClassName={DIAGRAM_HEIGHT}
  />
);
InvoiceTraceabilityPanel.displayName = "InvoiceTraceabilityPanel";
