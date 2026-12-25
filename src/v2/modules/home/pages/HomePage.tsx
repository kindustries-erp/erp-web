import * as React from "react";
import { Home } from "lucide-react";
import { V2PageLayout } from "@/v2/shared/components";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../home.locale";
import { HomePageDesktop } from "./HomePage.desktop";
import { HomePageMobile } from "./HomePage.mobile";
import type { HomePageProps } from "./HomePage.type";

/** Trang chủ: bản đồ phân hệ, bấm thẻ để mở trang; sơ đồ quy trình nằm ở trang Quy trình. */
export const HomePage: React.FC<HomePageProps> = (props) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();

  return (
    <V2PageLayout
      title={t("v2.home.title", "Trang chủ")}
      desc={t("v2.home.desc")}
      icon={<Home className="h-5 w-5" />}
    >
      {isMobile ? (
        <HomePageMobile {...props} />
      ) : (
        <HomePageDesktop {...props} />
      )}
    </V2PageLayout>
  );
};
