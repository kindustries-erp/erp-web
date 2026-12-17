import { AppThemeEnum } from "@/core/config/appStore";
import { V2ThemeGroup } from "@/v2/shared/theme";
import { Palette, Sun, Moon, Sparkles } from "@/v2/shared/components/atoms";

export const MOBILE_THEME_SECTIONS = [
  {
    group: V2ThemeGroup.SYSTEM,
    items: [
      {
        id: AppThemeEnum.SYSTEM,
        labelKey: "nav.bottom.themeSystem",
        fallback: "Theo hệ thống",
        icon: Palette,
        iconClass: "text-primary",
      },
    ],
  },
  {
    group: V2ThemeGroup.LIGHT,
    labelKey: "nav.bottom.themeGroupLight",
    fallback: "Sáng (Light)",
    items: [
      {
        id: AppThemeEnum.CLASSIC_LIGHT,
        labelKey: "nav.bottom.themeClassicLight",
        fallback: "Light Classic",
        icon: Sun,
        iconClass: "text-warn-fg",
      },
      {
        id: AppThemeEnum.SHELL_LIGHT,
        labelKey: "nav.bottom.themeShellLight",
        fallback: "Light Shell",
        icon: Sun,
        iconClass: "text-warn-fg",
      },
      {
        id: AppThemeEnum.MODERN_LIGHT,
        labelKey: "nav.bottom.themeModernLight",
        fallback: "Light Modern",
        icon: Sun,
        iconClass: "text-warn-fg",
      },
    ],
  },
  {
    group: V2ThemeGroup.DARK,
    labelKey: "nav.bottom.themeGroupDark",
    fallback: "Tối (Dark)",
    items: [
      {
        id: AppThemeEnum.CLASSIC_DARK,
        labelKey: "nav.bottom.themeClassicDark",
        fallback: "Dark Classic",
        icon: Moon,
        iconClass: "text-muted-fg",
      },
      {
        id: AppThemeEnum.SHELL_DARK,
        labelKey: "nav.bottom.themeShellDark",
        fallback: "Dark Shell",
        icon: Moon,
        iconClass: "text-muted-fg",
      },
      {
        id: AppThemeEnum.MODERN_DARK,
        labelKey: "nav.bottom.themeModernDark",
        fallback: "Dark Modern",
        icon: Moon,
        iconClass: "text-muted-fg",
      },
      {
        id: AppThemeEnum.MIDNIGHT,
        labelKey: "nav.bottom.themeMidnight",
        fallback: "Midnight",
        icon: Sparkles,
        iconClass: "text-primary",
      },
    ],
  },
];
