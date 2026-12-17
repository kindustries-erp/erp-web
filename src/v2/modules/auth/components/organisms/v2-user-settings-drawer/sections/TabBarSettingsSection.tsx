import {
  DrawerSection,
  V2Icon,
  V2Kbd,
  V2Switch,
  V2Text,
} from "@/v2/shared/components";
import { Layers } from "@/v2/shared/components/atoms/v2-icon/icons";
import {
  V2_TAB_SHORTCUTS,
  formatV2ShortcutLabel,
  isV2MacPlatform,
} from "@/v2/shared/constants";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { TabBarSettingsSectionProps } from "../V2UserSettingsDrawer.type";

/** Section bật/tắt hiển thị thanh tab điều hướng trong Cài đặt hệ thống cá nhân. */
export function TabBarSettingsSection({
  showTabBar,
  onToggleTabBar,
}: TabBarSettingsSectionProps) {
  const { t } = useV2Translation();
  const title = t("v2.userSettings.tabBar.toggleTitle", "Hiển thị thanh tab");

  return (
    <DrawerSection
      title={t("v2.userSettings.tabBar.sectionTitle", "Thanh tab điều hướng")}
      data-testid="settings-tab-bar-section"
    >
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/20 p-3">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          <V2Icon
            icon={Layers}
            size={16}
            className="text-primary shrink-0 mt-0.5"
          />
          <div className="space-y-0.5 min-w-0">
            <V2Text variant="body-sm" weight="medium">
              {title}
            </V2Text>
            <V2Text variant="helper" as="p">
              {t(
                "v2.userSettings.tabBar.toggleDesc",
                "Bật hoặc tắt thanh tab các trang đang mở ở cạnh trên/dưới vùng làm việc.",
              )}
            </V2Text>
            <V2Text
              variant="helper"
              as="p"
              className="flex items-center gap-1.5"
            >
              {t("v2.statusBar.shortcutLabel", "Phím tắt")}:
              <V2Kbd
                keys={formatV2ShortcutLabel(
                  V2_TAB_SHORTCUTS.toggleTabBar,
                  isV2MacPlatform(),
                )}
              />
            </V2Text>
          </div>
        </div>

        <V2Switch
          checked={showTabBar}
          onCheckedChange={onToggleTabBar}
          data-testid="settings-tab-bar-switch"
          aria-label={title}
        />
      </div>
    </DrawerSection>
  );
}
