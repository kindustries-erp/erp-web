import { AppThemeEnum, type AppTheme } from "@/core/config/appStore";
import { getActiveSystemLanguages } from "@/core/config/languages";
import {
  DrawerSection,
  V2Combobox,
  V2Divider,
  V2Icon,
  V2Stack,
  V2Text,
  type V2ComboboxOption,
} from "@/v2/shared/components";
import {
  Globe,
  Moon,
  Palette,
  Sparkles,
  Sun,
} from "@/v2/shared/components/atoms/v2-icon/icons";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ThemeGroup } from "@/v2/shared/theme";
import type { GeneralSettingsSectionProps } from "../V2UserSettingsDrawer.type";
import { THEME_GROUPS } from "./ThemeSettingsSection.data";
import { TimezoneSettingsSection } from "./TimezoneSettingsSection";

/** Section chọn Ngôn ngữ, Giao diện (Theme) và Múi giờ trong Cài đặt chung. */
export function GeneralSettingsSection({
  locale,
  onChangeLocale,
  appTheme,
  onChangeAppTheme,
  timezone,
  onChangeTimezone,
}: GeneralSettingsSectionProps) {
  const { t } = useV2Translation();

  const languageOptions: V2ComboboxOption[] = getActiveSystemLanguages().map(
    (lang) => ({
      value: lang.code,
      label: lang.nativeName,
      icon: (
        <V2Text as="span" variant="body-sm" className="leading-none">
          {lang.flag}
        </V2Text>
      ),
    }),
  );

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

  const languageLabel = t(
    "v2.userSettings.language.sectionTitle",
    "Ngôn ngữ hiển thị",
  );
  const themeLabel = t(
    "v2.userSettings.appearance.sectionTitle",
    "Giao diện (Theme)",
  );

  return (
    <DrawerSection
      title={t(
        "v2.userSettings.general.sectionTitle",
        "Ngôn ngữ, Giao diện & Múi giờ",
      )}
      data-testid="settings-general-section"
    >
      <V2Stack gap="md">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5" data-testid="settings-language-combobox">
            <div className="flex items-center gap-1.5">
              <V2Icon
                icon={Globe}
                size={13}
                className="text-muted-fg shrink-0"
              />
              <V2Text variant="label">{languageLabel}</V2Text>
            </div>
            <V2Combobox
              options={languageOptions}
              value={locale}
              searchable={false}
              clearable={false}
              aria-label={languageLabel}
              onValueChange={(next) => {
                if (next === "vi" || next === "en") {
                  onChangeLocale(next);
                }
              }}
            />
          </div>

          <div className="space-y-1.5" data-testid="settings-theme-combobox">
            <div className="flex items-center gap-1.5">
              <V2Icon
                icon={Palette}
                size={13}
                className="text-muted-fg shrink-0"
              />
              <V2Text variant="label">{themeLabel}</V2Text>
            </div>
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
        </div>

        <V2Divider orientation="horizontal" className="opacity-60" />

        <TimezoneSettingsSection
          timezone={timezone}
          onChangeTimezone={onChangeTimezone}
        />
      </V2Stack>
    </DrawerSection>
  );
}
