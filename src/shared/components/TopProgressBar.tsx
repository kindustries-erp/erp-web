import { useUIStore } from "@/core/config/uiStore";
import { useAppStore, isLightShellTheme } from "@/core/config/appStore";
import { useV2UiSettingsStore } from "@/v2/shared/stores/useV2UiSettingsStore";
import {
  V2TopProgressBar,
  V2TopProgressBarTone,
} from "@/v2/shared/components/atoms/v2-top-progress-bar";

export function TopProgressBar() {
  const globalLoading = useUIStore((s) => s.globalLoading);
  const appTheme = useAppStore((s) => s.appTheme);
  const topProgressBarEnabled = useV2UiSettingsStore(
    (s) => s.topProgressBarEnabled,
  );

  const isLightShell = isLightShellTheme(appTheme);

  return (
    <V2TopProgressBar
      visible={globalLoading && topProgressBarEnabled}
      tone={
        isLightShell
          ? V2TopProgressBarTone.CONTRAST
          : V2TopProgressBarTone.PRIMARY
      }
    />
  );
}
