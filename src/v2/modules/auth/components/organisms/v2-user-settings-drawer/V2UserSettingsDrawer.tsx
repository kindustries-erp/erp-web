import {
  V2DrawerLayout,
  V2Icon,
  V2Stack,
  V2StandardDrawer,
  type V2TabItemData,
} from "@/v2/shared/components";
import {
  Palette,
  Settings,
  SlidersHorizontal,
} from "@/v2/shared/components/atoms/v2-icon/icons";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2UserSettingsDrawer } from "./hooks/useV2UserSettingsDrawer";
import { FontSizeSettingsSection } from "./sections/FontSizeSettingsSection";
import { GeneralSettingsSection } from "./sections/GeneralSettingsSection";
import { LoadingStateSettingsSection } from "./sections/LoadingStateSettingsSection";
import { SettingsLivePreviewPanel } from "./sections/SettingsLivePreviewPanel";
import { TabBarSettingsSection } from "./sections/TabBarSettingsSection";
import { ThemeColorsSettingsSection } from "./sections/ThemeColorsSettingsSection";
import { ThemeSettingsSection } from "./sections/ThemeSettingsSection";
import type { V2UserSettingsDrawerProps } from "./V2UserSettingsDrawer.type";

export function V2UserSettingsDrawer({
  open,
  onClose,
}: V2UserSettingsDrawerProps) {
  const { t } = useV2Translation();
  const {
    appTheme,
    locale,
    fontSize,
    loadingVariant,
    topProgressBarEnabled,
    showTabBar,
    themeColors,
    timezone,
    previewingTopProgress,
    setAppTheme,
    changeLanguage,
    setFontSize,
    setLoadingVariant,
    setTopProgressBarEnabled,
    setShowTabBar,
    setThemeColor,
    setTimezone,
    resetThemeColors,
    resetUiSettings,
    triggerTopProgressPreview,
  } = useV2UserSettingsDrawer();

  const tabs: V2TabItemData[] = [
    {
      id: "general",
      label: t("v2.userSettings.tabs.general", "Chung"),
      icon: SlidersHorizontal,
      content: (
        <V2Stack gap="md">
          <GeneralSettingsSection
            locale={locale}
            onChangeLocale={changeLanguage}
            timezone={timezone}
            onChangeTimezone={setTimezone}
          />
          <TabBarSettingsSection
            showTabBar={showTabBar}
            onToggleTabBar={setShowTabBar}
          />
          <LoadingStateSettingsSection
            loadingVariant={loadingVariant}
            topProgressBarEnabled={topProgressBarEnabled}
            previewingTopProgress={previewingTopProgress}
            onChangeLoadingVariant={setLoadingVariant}
            onToggleTopProgressBar={setTopProgressBarEnabled}
            onTriggerTopProgressPreview={triggerTopProgressPreview}
          />
        </V2Stack>
      ),
    },
    {
      id: "display",
      label: t("v2.userSettings.tabs.display", "Hiển thị"),
      icon: Palette,
      content: (
        <V2Stack gap="md">
          <FontSizeSettingsSection
            fontSize={fontSize}
            onChangeFontSize={setFontSize}
          />
          <ThemeSettingsSection
            appTheme={appTheme}
            onChangeAppTheme={setAppTheme}
          />
          <ThemeColorsSettingsSection
            themeColors={themeColors}
            onChangeThemeColor={setThemeColor}
            onResetThemeColors={resetThemeColors}
          />
        </V2Stack>
      ),
    },
  ];

  return (
    <V2StandardDrawer
      open={open}
      onClose={onClose}
      mode="edit"
      confirmOnClose={false}
      layout={V2DrawerLayout.TWO_COLUMNS}
      size="lg"
      icon={
        <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <V2Icon icon={Settings} size={16} />
        </div>
      }
      title={t("v2.userSettings.title", "Cài đặt hệ thống cá nhân")}
      subtitle={t(
        "v2.userSettings.subtitle",
        "Tùy chỉnh giao diện, ngôn ngữ, cỡ chữ và hiệu ứng tải toàn ứng dụng",
      )}
      tabs={tabs}
      defaultTabKey="general"
      actions={[
        {
          label: t("v2.userSettings.resetDefault", "Khôi phục mặc định"),
          variant: "outline",
          onClick: resetUiSettings,
        },
        {
          label: t("v2.userSettings.close", "Đóng"),
          variant: "secondary",
          onClick: onClose,
        },
      ]}
      rightPanel={
        <SettingsLivePreviewPanel
          loadingVariant={loadingVariant}
          topProgressBarEnabled={topProgressBarEnabled}
          timezone={timezone}
        />
      }
    />
  );
}
