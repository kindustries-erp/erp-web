import * as React from "react";
import { useV2SelectionSummaryStore } from "@/v2/shared/stores/useV2SelectionSummaryStore";
import { V2SelectionSummary } from "./V2SelectionSummary";

/** Chip tổng các dòng đã chọn của bảng đang mở, đặt ở status bar (footer). Không có dòng chọn thì không hiện. */
export const V2SelectionSummaryFooter: React.FC = () => {
  const payload = useV2SelectionSummaryStore((state) => state.payload);
  if (!payload) return null;
  return (
    <V2SelectionSummary
      count={payload.count}
      metrics={payload.metrics}
      primaryKey={payload.primaryKey}
    />
  );
};
