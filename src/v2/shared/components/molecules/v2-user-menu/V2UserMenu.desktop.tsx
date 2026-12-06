import * as React from "react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { useT } from "@/core/i18n";
import { Popover } from "@/core/components/ui/Popover";
import { getBuildVersionLabel } from "@/shared/utils";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Divider } from "@/v2/shared/components/atoms/v2-divider";
import {
  V2Icon,
  Building2,
  Settings,
  LogOut,
  ChevronRight,
} from "@/v2/shared/components/atoms/v2-icon";
import { V2UserMenuProfileHeader } from "./V2UserMenu.header";
import {
  V2PopoverAlign,
  V2PopoverSide,
  type V2UserMenuProps,
} from "./V2UserMenu.type";

export const V2UserMenuDesktop: React.FC<V2UserMenuProps> = ({
  children,
  onOpenProfile,
  onOpenSettings,
  onOpenCompanyProfile,
  onOpenChangelog,
  side = V2PopoverSide.TOP,
  align = V2PopoverAlign.START,
}) => {
  const { logoutAction, employee } = useAuthStore();
  const t = useT();
  const [open, setOpen] = React.useState(false);

  const displayName = employee?.full_name ?? t("nav.bottom.userFallback");
  const email = employee?.email ?? "";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((w: string) => w[0].toUpperCase())
    .join("");

  const profileHeaderBody = (
    <V2UserMenuProfileHeader
      initials={initials}
      displayName={displayName}
      email={email}
    />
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

        {(onOpenSettings || onOpenCompanyProfile) && (
          <V2Divider orientation="horizontal" className="my-1" />
        )}

        {onOpenCompanyProfile && (
          <V2Button
            type="button"
            variant="ghost"
            size="xs"
            data-testid="v2-user-menu-company-profile-trigger"
            onClick={() => {
              setOpen(false);
              onOpenCompanyProfile();
            }}
            className="w-full h-auto justify-start gap-2.5 px-2.5 py-2 text-xs text-foreground/80 hover:bg-accent/60 hover:text-foreground rounded-lg font-normal"
          >
            <V2Icon icon={Building2} size={14} className="opacity-75" />
            <V2Text as="span" variant="caption" className="text-inherit">
              {t("topbar.userMenu.companyProfile")}
            </V2Text>
          </V2Button>
        )}

        {onOpenSettings && (
          <V2Button
            type="button"
            variant="ghost"
            size="xs"
            data-testid="v2-user-menu-settings-trigger"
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
          className="w-full h-auto mt-2 py-1 px-2 rounded-md hover:bg-accent/50 justify-center gap-1.5 text-3xs font-semibold text-muted-fg hover:text-primary tracking-wider uppercase"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <V2Text
            as="span"
            variant="caption"
            truncate
            className="text-3xs font-semibold text-inherit"
          >
            {getBuildVersionLabel()}
          </V2Text>
        </V2Button>
      </div>
    </div>
  );

  return (
    <Popover
      content={content}
      side={side}
      align={align}
      open={open}
      onOpenChange={setOpen}
      glass
    >
      {children}
    </Popover>
  );
};
V2UserMenuDesktop.displayName = "V2UserMenuDesktop";
