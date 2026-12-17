import { LayoutDashboard } from "lucide-react";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2PageLayout } from "@/v2/shared/components/templates/v2-page-layout";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { CasesDashboardGaragePageDesktop } from "./CasesDashboardGaragePage.desktop";
import { CasesDashboardGaragePageMobile } from "./CasesDashboardGaragePage.mobile";

/** Trang dashboard garage V2: chọn bố cục theo viewport. */
export function CasesDashboardGaragePage({
  embedded,
}: {
  /** Nằm trong tab của trang khác: trang ngoài đã có tiêu đề và khung. */
  embedded?: boolean;
}) {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const content = isMobile ? (
    <CasesDashboardGaragePageMobile />
  ) : (
    <CasesDashboardGaragePageDesktop />
  );
  if (embedded) return content;

  return (
    <V2PageLayout
      title={t("v2.casesDashboardGarage.title", "Dashboard Garage")}
      icon={<LayoutDashboard className="h-4 w-4" />}
    >
      <V2Stack className="min-h-0 flex-1 overflow-y-auto">{content}</V2Stack>
    </V2PageLayout>
  );
}
