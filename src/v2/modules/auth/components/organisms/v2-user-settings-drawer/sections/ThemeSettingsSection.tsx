import { AppThemeEnum, type AppTheme } from "@/core/config/appStore";
import {
  DrawerSection,
  V2Combobox,
  V2Icon,
  V2Stack,
  V2Text,
  type V2ComboboxOption,
} from "@/v2/shared/components";
import {
  Moon,
  Palette,
  Sparkles,
  Sun,
} from "@/v2/shared/components/atoms/v2-icon/icons";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ThemeGroup } from "@/v2/shared/theme";
import type { ThemeSettingsSectionProps } from "../V2UserSettingsDrawer.type";
import { THEME_GROUPS } from "./ThemeSettingsSection.data";

/** Section chọn Giao diện (Theme) trong tab Hiển thị. */
export function ThemeSettingsSection({
  appTheme,
  onChangeAppTheme,
}: ThemeSettingsSectionProps) {
  const { t } = useV2Translation();

  const themeOptions: V2ComboboxOption[] = THEME_GROUPS.flatMap((group) => {
    const groupLabel = t(group.labelKey, group.defaultLabel);
    return group.items.map((item) => {
      const ItemIcon =
        item.value === AppThemeEnum.SYSTEM
          ? Palette
          : item.value === AppThemeEnum.MIDNIGHT
            ? Sparkles
            : group.group === V2ThemeGroup.LIGHT
              ? Sun
              : Moon;
      const iconClass =
        item.value === AppThemeEnum.SYSTEM ||
        item.value === AppThemeEnum.MIDNIGHT
          ? "text-primary"
          : group.group === V2ThemeGroup.LIGHT
            ? "text-warn-fg"
            : "text-muted-fg";

      return {
        value: item.value,
        label: t(item.labelKey, item.defaultLabel),
        group: groupLabel,
        icon: <V2Icon icon={ItemIcon} size={14} className={iconClass} />,
      };
    });
  });

  const themeLabel = t(
    "v2.userSettings.appearance.sectionTitle",
    "Giao diện (Theme)",
  );

  return (
    <DrawerSection title={themeLabel} data-testid="settings-theme-section">
      <V2Stack gap="xs">
        <V2Text variant="caption" color="muted">
          {t(
            "v2.userSettings.appearance.description",
            "Chọn chế độ sáng, tối hoặc tự động theo thiết bị cho toàn ứng dụng.",
          )}
        </V2Text>
        <div data-testid="settings-theme-combobox">
          <V2Combobox
            options={themeOptions}
            value={appTheme}
            searchable={false}
            clearable={false}
            aria-label={themeLabel}
            onValueChange={(next) => {
              if (next) {
                onChangeAppTheme(next as AppTheme);
              }
            }}
          />
        </div>
      </V2Stack>
    </DrawerSection>
  );
}
