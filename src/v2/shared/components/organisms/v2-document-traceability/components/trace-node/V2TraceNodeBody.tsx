import React from "react";
import type { TraceabilityNode } from "../../types/traceability.type";
import type { TranslateFn } from "../../types/traceability.flow.type";
import type { TraceabilityVisualMeta } from "../../utils/traceability.visual";
import { V2TraceNodeCompactBody } from "./V2TraceNodeCompactBody";

export interface V2TraceNodeBodyProps {
  node: TraceabilityNode;
  meta: TraceabilityVisualMeta;
  t: TranslateFn;
}

/** Phần thân vùng thông tin chính của thẻ chứng từ (giữ nguyên bố cục gọn 300px) */
export const V2TraceNodeBody = React.memo(function V2TraceNodeBody({
  node,
  meta,
  t,
}: V2TraceNodeBodyProps) {
  return (
    <div
      data-testid="v2-trace-node-body"
      className="flex-1 space-y-2 px-3 py-2.5"
    >
      <V2TraceNodeCompactBody node={node} meta={meta} t={t} />
    </div>
  );
});
