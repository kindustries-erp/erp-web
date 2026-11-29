import { CasesDashboardGaragePageBody } from "./CasesDashboardGaragePage.body";

/** Bố cục mobile: một cột, các khối xếp dọc, lề 16px. */
export function CasesDashboardGaragePageMobile({
  embedded,
}: {
  embedded?: boolean;
}) {
  return <CasesDashboardGaragePageBody layout="mobile" embedded={embedded} />;
}
