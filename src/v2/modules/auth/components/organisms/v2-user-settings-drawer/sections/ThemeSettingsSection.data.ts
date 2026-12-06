import { AppThemeEnum, type AppTheme } from "@/core/config/appStore";
import { V2ThemeGroup } from "@/v2/shared/theme";

export interface ThemeOption {
  value: AppTheme;
  labelKey: string;
  defaultLabel: string;
}

export interface ThemeGroupConfig {
  group: V2ThemeGroup;
  labelKey: string;
  defaultLabel: string;
  items: ThemeOption[];
}

export const THEME_GROUPS: ThemeGroupConfig[] = [
  {
    group: V2ThemeGroup.SYSTEM,
    labelKey: "v2.userSettings.appearance.groups.system",
    defaultLabel: "Tự động",
    items: [
      {
        value: AppThemeEnum.SYSTEM,
        labelKey: "v2.userSettings.appearance.themes.system",
        defaultLabel: "Theo hệ thống",
      },
    ],
  },
  {
    group: V2ThemeGroup.LIGHT,
    labelKey: "v2.userSettings.appearance.groups.light",
    defaultLabel: "Sáng (Light)",
    items: [
      {
        value: AppThemeEnum.CLASSIC_LIGHT,
        labelKey: "v2.userSettings.appearance.themes.classic-light",
        defaultLabel: "Light Classic",
      },
      {
        value: AppThemeEnum.SHELL_LIGHT,
        labelKey: "v2.userSettings.appearance.themes.shell-light",
        defaultLabel: "Light Shell",
      },
      {
        value: AppThemeEnum.MODERN_LIGHT,
        labelKey: "v2.userSettings.appearance.themes.modern-light",
        defaultLabel: "Light Modern",
      },
    ],
  },
  {
    group: V2ThemeGroup.DARK,
    labelKey: "v2.userSettings.appearance.groups.dark",
    defaultLabel: "Tối (Dark)",
    items: [
      {
        value: AppThemeEnum.CLASSIC_DARK,
        labelKey: "v2.userSettings.appearance.themes.classic-dark",
        defaultLabel: "Dark Classic",
      },
      {
        value: AppThemeEnum.SHELL_DARK,
        labelKey: "v2.userSettings.appearance.themes.shell-dark",
        defaultLabel: "Dark Shell",
      },
      {
        value: AppThemeEnum.MODERN_DARK,
        labelKey: "v2.userSettings.appearance.themes.modern-dark",
        defaultLabel: "Dark Modern",
      },
      {
        value: AppThemeEnum.MIDNIGHT,
        labelKey: "v2.userSettings.appearance.themes.midnight",
        defaultLabel: "Midnight",
      },
    ],
  },
];
