import {
  GarageCaseGeneralInfo,
  GarageCasePerformance,
  GarageCaseStatusBadge,
  GarageCaseWarningsSection,
  type GarageCaseDetail,
  type GarageCasePerformanceProps,
} from "@/v2/core/cases-garage";

export interface GarageCaseFinancialsSidePanelProps {
  record: GarageCaseDetail;
  performance: GarageCasePerformanceProps;
}

/** Cột phải của tab Tài chính: cảnh báo dữ liệu, thông tin chung và hiệu quả kinh doanh (chỉ xem). */
export function GarageCaseFinancialsSidePanel({
  record,
  performance,
}: GarageCaseFinancialsSidePanelProps) {
  return (
    <>
      <GarageCaseWarningsSection codes={record.dataWarnings ?? []} />
      <GarageCaseGeneralInfo
        record={record}
        statusSlot={<GarageCaseStatusBadge status={record.statusName} />}
      />
      <GarageCasePerformance {...performance} />
    </>
  );
}
