import * as React from "react";
import { useAppStore } from "@/core/config/appStore";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { useT } from "@/core/i18n";
import { Popover } from "@/core/components/ui/Popover";
import { cn, getBuildVersionLabel } from "@/shared/utils";
import { getSystemLanguage } from "@/core/config/languages";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Divider } from "@/v2/shared/components/atoms/v2-divider";
import {
  V2Icon,
  Settings,
  Palette,
  Globe,
  LogOut,
  ChevronRight,
} from "@/v2/shared/components/atoms/v2-icon";
import { THEMES, V2UserMenuDesktopSubPanel } from "./V2UserMenu.theme-lang";
import type { V2UserMenuProps } from "./V2UserMenu.type";

export const V2UserMenuDesktop: React.FC<V2UserMenuProps> = ({
  children,
  onOpenProfile,
  onOpenSettings,
  onOpenChangelog,
  side = "top",
  align = "start",
}) => {
  const { appTheme, locale } = useAppStore();
  const { logoutAction, employee } = useAuthStore();
  const t = useT();
  const [open, setOpen] = React.useState(false);
  const [subMenu, setSubMenu] = React.useState<
    "appearance" | "language" | null
  >(null);

  const displayName = employee?.full_name ?? t("nav.bottom.userFallback");
  const email = employee?.email ?? "";
  const curThemeLabel =
    THEMES.find((o) => o.value === appTheme)?.labelKey ?? "";
  const langObj = getSystemLanguage(locale);
  const curLangLabel = langObj
    ? `${langObj.flag} ${langObj.nativeName}`
    : locale.toUpperCase();
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((w: string) => w[0].toUpperCase())
    .join("");

  const profileHeaderBody = (
    <>
      <div className="w-8 h-8 min-w-[32px] bg-primary rounded-full flex items-center justify-center text-primary-fg text-[10px] font-semibold flex-shrink-0">
        {initials}
      </div>
      <div className="min-w-0 flex-1">
        <V2Text as="p" variant="caption" weight="medium" truncate>
          {displayName}
        </V2Text>
        {email && (
          <V2Text
            as="p"
            variant="caption"
            color="muted"
            truncate
            className="text-[10px]"
          >
            {email}
          </V2Text>
        )}
      </div>
    </>
  );

  const content = (
    <div className="flex flex-row max-h-[85vh] overflow-y-auto">
      <div className="w-56 p-1.5">
        {onOpenProfile ? (
          <V2Button
            type="button"
            variant="ghost"
            size="xs"
            data-testid="v2-user-menu-profile-trigger"
            aria-label={t("topbar.userMenu.profile")}
            onClick={() => {
              setOpen(false);
              onOpenProfile();
            }}
            className="w-full h-auto px-2.5 py-2 justify-start gap-2.5 rounded-lg hover:bg-accent/60 text-left font-normal"
          >
            {profileHeaderBody}
            <V2Icon
              icon={ChevronRight}
              size={14}
              className="text-muted-fg opacity-60 flex-shrink-0"
            />
          </V2Button>
        ) : (
          <div className="px-2.5 py-2 flex items-center gap-2.5">
            {profileHeaderBody}
          </div>
        )}

        {onOpenSettings && (
          <V2Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => {
              setOpen(false);
              onOpenSettings();
            }}
            className="w-full h-auto justify-start gap-2.5 px-2.5 py-2 text-xs text-foreground/80 hover:bg-accent/60 hover:text-foreground rounded-lg font-normal"
          >
            <V2Icon icon={Settings} size={14} className="opacity-75" />
            <V2Text as="span" variant="caption" className="text-inherit">
              {t("nav.bottom.settings")}
            </V2Text>
          </V2Button>
        )}

        <V2Divider orientation="horizontal" className="my-1" />

        <V2Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() =>
            setSubMenu(subMenu === "appearance" ? null : "appearance")
          }
          className={cn(
            "w-full h-auto justify-between px-2.5 py-2 text-xs rounded-lg font-normal",
            subMenu === "appearance"
              ? "bg-accent/80 text-foreground font-medium"
              : "text-foreground/80 hover:bg-accent/60 hover:text-foreground",
          )}
        >
          <span className="flex items-center gap-2.5">
            <V2Icon icon={Palette} size={14} className="opacity-75" />
            <V2Text as="span" variant="caption" className="text-inherit">
              {t("nav.bottom.themeStyle")}
            </V2Text>
          </span>
          <span className="flex items-center gap-1 text-[10px] text-muted-fg">
            <V2Text
              as="span"
              variant="caption"
              color="muted"
              className="text-[10px]"
            >
              {t(curThemeLabel)}
            </V2Text>
            <V2Icon icon={ChevronRight} size={12} className="opacity-60" />
          </span>
        </V2Button>

        <V2Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => setSubMenu(subMenu === "language" ? null : "language")}
          className={cn(
            "w-full h-auto justify-between px-2.5 py-2 text-xs rounded-lg font-normal",
            subMenu === "language"
              ? "bg-accent/80 text-foreground font-medium"
              : "text-foreground/80 hover:bg-accent/60 hover:text-foreground",
          )}
        >
          <span className="flex items-center gap-2.5">
            <V2Icon icon={Globe} size={14} className="opacity-75" />
            <V2Text as="span" variant="caption" className="text-inherit">
              {t("nav.bottom.languageLabel")}
            </V2Text>
          </span>
          <span className="flex items-center gap-1 text-[10px] text-muted-fg">
            <V2Text
              as="span"
              variant="caption"
              color="muted"
              className="text-[10px]"
            >
              {curLangLabel}
            </V2Text>
            <V2Icon icon={ChevronRight} size={12} className="opacity-60" />
          </span>
        </V2Button>

        <V2Divider orientation="horizontal" className="my-1" />
        <V2Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={logoutAction}
          className="w-full h-auto justify-start gap-2.5 px-2.5 py-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive rounded-lg font-normal"
        >
          <V2Icon icon={LogOut} size={14} />
          <V2Text as="span" variant="caption" className="text-inherit">
            {t("nav.bottom.logout")}
          </V2Text>
        </V2Button>

        <V2Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => {
            setOpen(false);
            onOpenChangelog?.();
          }}
          className="w-full h-auto mt-2 py-1 px-2 rounded-md hover:bg-accent/50 justify-center gap-1.5 text-[9px] font-semibold text-muted-fg hover:text-primary tracking-wider uppercase"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <V2Text
            as="span"
            variant="caption"
            truncate
            className="text-[9px] font-semibold text-inherit"
          >
            {getBuildVersionLabel()}
          </V2Text>
        </V2Button>
      </div>

      {subMenu && <V2UserMenuDesktopSubPanel subMenu={subMenu} />}
    </div>
  );

  return (
    <Popover
      content={content}
      side={side}
      align={align}
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) setSubMenu(null);
      }}
      glass
    >
      {children}
    </Popover>
  );
};
V2UserMenuDesktop.displayName = "V2UserMenuDesktop";
