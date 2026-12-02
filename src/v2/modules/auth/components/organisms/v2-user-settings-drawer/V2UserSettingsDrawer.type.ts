import type { V2LoadingVariantType } from "@/v2/shared/components";
import type {
  V2FontSizePreset,
  V2ThemeColorMode,
  V2ThemeColorSlot,
  V2ThemeColorsConfig,
} from "@/v2/shared/theme";

export interface V2UserSettingsDrawerProps {
  open: boolean;
  onClose: () => void;
}

export interface FontSizeSettingsSectionProps {
  fontSize: V2FontSizePreset;
  onChangeFontSize: (preset: V2FontSizePreset) => void;
}

export interface LoadingStateSettingsSectionProps {
  loadingVariant: V2LoadingVariantType;
  topProgressBarEnabled: boolean;
  previewingTopProgress: boolean;
  onChangeLoadingVariant: (variant: V2LoadingVariantType) => void;
  onToggleTopProgressBar: (enabled: boolean) => void;
  onTriggerTopProgressPreview: () => void;
}

export interface ThemeColorsSettingsSectionProps {
  themeColors: V2ThemeColorsConfig;
  onChangeThemeColor: (
    mode: V2ThemeColorMode,
    slot: V2ThemeColorSlot,
    hex?: string,
  ) => void;
  onResetThemeColors: () => void;
}

export interface TimezoneSettingsSectionProps {
  timezone: string;
  onChangeTimezone: (timezone: string) => void;
}
