import * as React from "react";
import { useAppStore } from "@/core/config/appStore";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Divider } from "@/v2/shared/components/atoms/v2-divider";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Icon, Sun, Moon } from "@/v2/shared/components/atoms/v2-icon";
import { AppTooltip } from "@/v2/shared/components/atoms/v2-tooltip";
import { V2Popover } from "@/v2/shared/components/molecules/v2-popover";
import { V2UserMenuDesktopSubPanel } from "@/v2/shared/components/molecules/v2-user-menu";
import { isAppThemeDark } from "./V2StatusBarUtilities.helper";

/**
 * Hai nút Theme & Ngôn ngữ trên Footer Status Bar:
 * - Hover: hiển thị AppTooltip mô tả chức năng
 * - Click: mở V2Popover chứa bảng chọn Theme / Ngôn ngữ giống User Menu
 */
export const V2StatusBarThemeLangControls: React.FC = () => {
  const { t, locale } = useV2Translation();
  const appTheme = useAppStore((s) => s.appTheme);
  const isDark = isAppThemeDark(appTheme);

  const themeLabel = t("v2.statusBar.toggleTheme", "Chuyển giao diện Sáng/Tối");
  const localeLabel = t("v2.statusBar.toggleLocale", "Đổi ngôn ngữ VI/EN");

  return (
    <>
      <V2Popover
        side="top"
        align="end"
        sideOffset={8}
        glass
        hideCloseButton
        className="w-56 min-w-0 p-0 overflow-hidden"
        content={<V2UserMenuDesktopSubPanel subMenu="appearance" standalone />}
        trigger={
          <span className="inline-flex">
            <AppTooltip content={themeLabel} side="top" triggerOnFocus={false}>
              <V2Button
                type="button"
                variant="ghost"
                size="xs"
                aria-label={themeLabel}
                className="h-5 w-5 p-0 inline-flex items-center justify-center rounded text-muted-fg hover:text-foreground hover:bg-surface-hover"
              >
                <V2Icon
                  icon={isDark ? Sun : Moon}
                  size={12}
                  aria-hidden="true"
                />
              </V2Button>
            </AppTooltip>
          </span>
        }
      />

      <V2Divider orientation="vertical" className="h-3 bg-border/60" />

      <V2Popover
        side="top"
        align="end"
        sideOffset={8}
        glass
        hideCloseButton
        className="w-56 min-w-0 p-0 overflow-hidden"
        content={<V2UserMenuDesktopSubPanel subMenu="language" standalone />}
        trigger={
          <span className="inline-flex">
            <AppTooltip content={localeLabel} side="top" triggerOnFocus={false}>
              <V2Button
                type="button"
                variant="ghost"
                size="xs"
                aria-label={localeLabel}
                className="h-5 px-1.5 inline-flex items-center justify-center rounded leading-none text-[10px] font-semibold uppercase tracking-wide text-muted-fg hover:text-foreground hover:bg-surface-hover"
              >
                <V2Text
                  as="span"
                  variant="caption"
                  className="text-[10px] font-semibold leading-none text-inherit"
                >
                  {locale === "vi" ? "VI" : "EN"}
                </V2Text>
              </V2Button>
            </AppTooltip>
          </span>
        }
      />
    </>
  );
};

V2StatusBarThemeLangControls.displayName = "V2StatusBarThemeLangControls";
