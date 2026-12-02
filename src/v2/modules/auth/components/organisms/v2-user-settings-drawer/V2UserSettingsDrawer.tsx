import {
  V2DrawerLayout,
  V2Icon,
  V2Stack,
  V2StandardDrawer,
} from "@/v2/shared/components";
import { Settings } from "@/v2/shared/components/atoms/v2-icon/icons";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2UserSettingsDrawer } from "./hooks/useV2UserSettingsDrawer";
import { FontSizeSettingsSection } from "./sections/FontSizeSettingsSection";
import { LoadingStateSettingsSection } from "./sections/LoadingStateSettingsSection";
import { SettingsLivePreviewPanel } from "./sections/SettingsLivePreviewPanel";
import { ThemeColorsSettingsSection } from "./sections/ThemeColorsSettingsSection";
import { TimezoneSettingsSection } from "./sections/TimezoneSettingsSection";
import type { V2UserSettingsDrawerProps } from "./V2UserSettingsDrawer.type";

export function V2UserSettingsDrawer({
  open,
  onClose,
}: V2UserSettingsDrawerProps) {
  const { t } = useV2Translation();
  const {
    fontSize,
    loadingVariant,
    topProgressBarEnabled,
    themeColors,
    timezone,
    previewingTopProgress,
    setFontSize,
    setLoadingVariant,
    setTopProgressBarEnabled,
    setThemeColor,
    setTimezone,
    resetThemeColors,
    resetUiSettings,
    triggerTopProgressPreview,
  } = useV2UserSettingsDrawer();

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
        "Tùy chỉnh cỡ chữ và hiệu ứng tải toàn ứng dụng",
      )}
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
      leftPanel={
        <V2Stack gap="md">
          <FontSizeSettingsSection
            fontSize={fontSize}
            onChangeFontSize={setFontSize}
          />

          <ThemeColorsSettingsSection
            themeColors={themeColors}
            onChangeThemeColor={setThemeColor}
            onResetThemeColors={resetThemeColors}
          />

          <TimezoneSettingsSection
            timezone={timezone}
            onChangeTimezone={setTimezone}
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
      }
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
