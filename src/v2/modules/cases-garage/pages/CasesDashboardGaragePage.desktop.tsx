import { CasesDashboardGaragePageBody } from "./CasesDashboardGaragePage.body";

/** Bố cục desktop: thẻ KPI ba cột, phễu và bảng phân loại song song. */
export function CasesDashboardGaragePageDesktop({
  embedded,
}: {
  embedded?: boolean;
}) {
  return <CasesDashboardGaragePageBody layout="desktop" embedded={embedded} />;
}
