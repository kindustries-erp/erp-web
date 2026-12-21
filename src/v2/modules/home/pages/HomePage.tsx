import * as React from "react";
import { Home } from "lucide-react";
import { V2PageLayout } from "@/v2/shared/components";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../home.locale";
import { HomeViewMode, useHomeViewMode } from "../hooks/useHomeViewMode";
import { HomePageDesktop } from "./HomePage.desktop";
import { HomePageDesktopCanvas } from "./HomePage.desktop.canvas";
import { HomePageMobile } from "./HomePage.mobile";
import type { HomePageProps } from "./HomePage.type";

/** Trang chủ: sơ đồ quy trình toàn ERP, bấm thẻ để mở trang. */
export const HomePage: React.FC<HomePageProps> = (props) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const { viewMode, setViewMode } = useHomeViewMode();
  const isCanvas = !isMobile && viewMode === HomeViewMode.CANVAS;

  return (
    <V2PageLayout
      title={t("v2.home.title", "Trang chủ")}
      desc={t("v2.home.desc")}
      icon={<Home className="h-5 w-5" />}
      contentClassName={isCanvas ? "pb-0" : undefined}
    >
      {isMobile ? (
        <HomePageMobile {...props} />
      ) : isCanvas ? (
        <HomePageDesktopCanvas
          {...props}
          onSwitchToHub={() => setViewMode(HomeViewMode.HUB)}
        />
      ) : (
        <HomePageDesktop
          {...props}
          onOpenCanvas={() => setViewMode(HomeViewMode.CANVAS)}
        />
      )}
    </V2PageLayout>
  );
};
