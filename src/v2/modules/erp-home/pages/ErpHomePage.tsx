import * as React from "react";
import { Home } from "lucide-react";
import { V2PageLayout } from "@/v2/shared/components";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../erpHome.locale";
import { ErpHomePageDesktop } from "./ErpHomePage.desktop";
import { ErpHomePageMobile } from "./ErpHomePage.mobile";
import type { ErpHomePageProps } from "./ErpHomePage.type";

/** Trang chủ: sơ đồ quy trình toàn ERP, bấm thẻ để mở trang. */
export const ErpHomePage: React.FC<ErpHomePageProps> = (props) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();

  return (
    <V2PageLayout
      title={t("v2.erpHome.title", "Trang chủ")}
      desc={t("v2.erpHome.desc")}
      icon={<Home className="h-5 w-5" />}
    >
      {isMobile ? (
        <ErpHomePageMobile {...props} />
      ) : (
        <ErpHomePageDesktop {...props} />
      )}
    </V2PageLayout>
  );
};
