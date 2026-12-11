import { AppThemeEnum, type AppTheme } from "@/core/config/appStore";
import { V2ThemeGroup } from "@/v2/shared/theme";

export interface V2UserMenuThemeItem {
  value: AppTheme;
  labelKey: string;
  group: V2ThemeGroup;
}

export interface V2UserMenuThemeSection {
  group: V2ThemeGroup;
  labelKey?: string;
  items: V2UserMenuThemeItem[];
}

export const THEME_SECTIONS: V2UserMenuThemeSection[] = [
  {
    group: V2ThemeGroup.SYSTEM,
    items: [
      {
        value: AppThemeEnum.SYSTEM,
        labelKey: "nav.bottom.themeSystem",
        group: V2ThemeGroup.SYSTEM,
      },
    ],
  },
  {
    group: V2ThemeGroup.LIGHT,
    labelKey: "nav.bottom.themeGroupLight",
    items: [
      {
        value: AppThemeEnum.CLASSIC_LIGHT,
        labelKey: "nav.bottom.themeClassicLight",
        group: V2ThemeGroup.LIGHT,
      },
      {
        value: AppThemeEnum.SHELL_LIGHT,
        labelKey: "nav.bottom.themeShellLight",
        group: V2ThemeGroup.LIGHT,
      },
      {
        value: AppThemeEnum.MODERN_LIGHT,
        labelKey: "nav.bottom.themeModernLight",
        group: V2ThemeGroup.LIGHT,
      },
    ],
  },
  {
    group: V2ThemeGroup.DARK,
    labelKey: "nav.bottom.themeGroupDark",
    items: [
      {
        value: AppThemeEnum.CLASSIC_DARK,
        labelKey: "nav.bottom.themeClassicDark",
        group: V2ThemeGroup.DARK,
      },
      {
        value: AppThemeEnum.SHELL_DARK,
        labelKey: "nav.bottom.themeShellDark",
        group: V2ThemeGroup.DARK,
      },
      {
        value: AppThemeEnum.MODERN_DARK,
        labelKey: "nav.bottom.themeModernDark",
        group: V2ThemeGroup.DARK,
      },
      {
        value: AppThemeEnum.MIDNIGHT,
        labelKey: "nav.bottom.themeMidnight",
        group: V2ThemeGroup.DARK,
      },
    ],
  },
];

export const THEMES: V2UserMenuThemeItem[] = THEME_SECTIONS.flatMap(
  (section) => section.items,
);
