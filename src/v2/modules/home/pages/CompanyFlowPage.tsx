import * as React from "react";
import { Workflow } from "lucide-react";
import { V2EmptyState, V2PageLayout } from "@/v2/shared/components";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../home.locale";
import { CompanyFlowPageDesktop } from "./CompanyFlowPage.desktop";
import { useCompanyFlowPage } from "./CompanyFlowPage.hook";
import { CompanyFlowPageMobile } from "./CompanyFlowPage.mobile";
import type { CompanyFlowPageProps } from "./CompanyFlowPage.type";

/** Tầng 1 của trang quy trình: phòng ban công ty, các đơn vị con và nơi chứng từ dồn về. */
export const CompanyFlowPage: React.FC<CompanyFlowPageProps> = (props) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const state = useCompanyFlowPage(props);
  const showCanvas = !isMobile && state.hasAccess;

  return (
    <V2PageLayout
      title={t("v2.home.company.pageTitle")}
      desc={t("v2.home.company.pageDesc")}
      icon={<Workflow className="h-5 w-5" />}
      contentClassName={showCanvas ? "pb-0" : undefined}
    >
      {!state.hasAccess ? (
        <V2EmptyState title={t("v2.home.company.empty")} />
      ) : isMobile ? (
        <CompanyFlowPageMobile groups={state.groups} actions={state.actions} />
      ) : (
        <CompanyFlowPageDesktop
          canvas={state.canvas}
          actions={state.actions}
          headerActions={state.headerActions}
        />
      )}
    </V2PageLayout>
  );
};
