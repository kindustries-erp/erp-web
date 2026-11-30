import { useUIStore } from "@/core/config/uiStore";
import { useAppStore, isLightShellTheme } from "@/core/config/appStore";
import {
  V2TopProgressBar,
  V2TopProgressBarTone,
} from "@/v2/shared/components/atoms/v2-top-progress-bar";

export function TopProgressBar() {
  const globalLoading = useUIStore((s) => s.globalLoading);
  const appTheme = useAppStore((s) => s.appTheme);

  const isLightShell = isLightShellTheme(appTheme);

  return (
    <V2TopProgressBar
      visible={globalLoading}
      tone={
        isLightShell
          ? V2TopProgressBarTone.CONTRAST
          : V2TopProgressBarTone.PRIMARY
      }
    />
  );
}
