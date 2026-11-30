import type { V2LoadingVariantType } from "@/v2/shared/components";
import type { V2FontSizePreset } from "@/v2/shared/theme";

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
