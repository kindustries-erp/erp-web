import * as React from "react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { useT } from "@/core/i18n";
import { V2BottomSheet } from "@/v2/shared/components/molecules/v2-bottom-sheet";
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
import { getBuildVersionLabel } from "@/shared/utils";
import { V2UserMenuProfileHeader } from "./V2UserMenu.header";
import type { V2UserMenuProps } from "./V2UserMenu.type";

export const V2UserMenuMobile: React.FC<V2UserMenuProps> = ({
  children,
  onOpenProfile,
  onOpenSettings,
  onOpenCompanyProfile,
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
      nameVariant="body-sm"
      nameWeight="semibold"
    />
  );

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setOpen(true)}
        className="cursor-pointer inline-flex items-center"
        data-testid="v2-user-menu-mobile-trigger"
      >
        {children}
      </div>

      <V2BottomSheet
        open={open}
        onOpenChange={setOpen}
        maxHeightClass="max-h-[85dvh] h-auto"
        bodyClassName="p-0 overflow-y-auto"
        hideCloseButton
      >
        {onOpenProfile ? (
          <V2Button
            type="button"
            variant="ghost"
            data-testid="v2-user-menu-profile-trigger"
            aria-label={t("topbar.userMenu.profile")}
            onClick={() => {
              setOpen(false);
              onOpenProfile();
            }}
            className="w-full h-auto px-4 py-3 justify-start gap-3 rounded-none bg-surface/50 dark:bg-card/40 hover:bg-accent/70 dark:hover:bg-white/[0.06] text-left font-normal"
          >
            {profileHeaderBody}
            <V2Icon
              icon={ChevronRight}
              size={16}
              className="text-muted-fg opacity-60 shrink-0"
            />
          </V2Button>
        ) : (
          <div className="px-4 py-3 flex items-center gap-3 bg-surface/50 dark:bg-card/40">
            {profileHeaderBody}
          </div>
        )}

        <div className="p-3 flex flex-col gap-1">
          {(onOpenSettings || onOpenCompanyProfile) && (
            <V2Divider orientation="horizontal" className="my-1 opacity-50" />
          )}

          {onOpenCompanyProfile && (
            <V2Button
              type="button"
              variant="ghost"
              data-testid="v2-user-menu-company-profile-trigger"
              onClick={() => {
                setOpen(false);
                onOpenCompanyProfile();
              }}
              className="w-full h-auto justify-start gap-3 px-3 py-2.5 text-sm font-medium text-foreground hover:bg-accent/70 dark:hover:bg-white/[0.06] rounded-xl"
            >
              <V2Icon
                icon={Building2}
                size={18}
                className="text-muted-fg shrink-0"
              />
              <V2Text as="span" variant="body-sm" className="text-inherit">
                {t("topbar.userMenu.companyProfile")}
              </V2Text>
            </V2Button>
          )}

          {onOpenSettings && (
            <V2Button
              type="button"
              variant="ghost"
              data-testid="v2-user-menu-settings-trigger"
              onClick={() => {
                setOpen(false);
                onOpenSettings();
              }}
              className="w-full h-auto justify-start gap-3 px-3 py-2.5 text-sm font-medium text-foreground hover:bg-accent/70 dark:hover:bg-white/[0.06] rounded-xl"
            >
              <V2Icon
                icon={Settings}
                size={18}
                className="text-muted-fg shrink-0"
              />
              <V2Text as="span" variant="body-sm" className="text-inherit">
                {t("nav.bottom.settings")}
              </V2Text>
            </V2Button>
          )}

          <V2Divider orientation="horizontal" className="my-1 opacity-50" />

          <V2Button
            type="button"
            variant="ghost"
            onClick={logoutAction}
            className="w-full h-auto justify-start gap-3 px-3 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/10 hover:text-destructive rounded-xl"
          >
            <V2Icon
              icon={LogOut}
              size={18}
              className="text-destructive shrink-0"
            />
            <V2Text as="span" variant="body-sm" className="text-inherit">
              {t("nav.bottom.logout")}
            </V2Text>
          </V2Button>

          <div className="mt-3 mb-2 flex items-center justify-center gap-1.5 text-2xs text-muted-fg">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <V2Text
              as="span"
              variant="caption"
              color="muted"
              className="font-mono text-2xs"
            >
              {getBuildVersionLabel()}
            </V2Text>
          </div>
        </div>
      </V2BottomSheet>
    </>
  );
};
V2UserMenuMobile.displayName = "V2UserMenuMobile";
