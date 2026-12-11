import React, { useCallback, type Dispatch, type SetStateAction } from "react";
import { ChevronsUpDown } from "lucide-react";
import {
  V2PopoverAlign,
  V2PopoverSide,
  V2Text,
  V2UserMenu,
} from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import {
  V2_IDENTITY_SIZE_CLASS,
  V2_IDENTITY_TEXT_SIZE_CLASS,
} from "@/v2/shared/constants";
import { getShellInitials } from "../helpers/v2ShellIdentity.helper";

interface UseV2ShellUserMenuNodeOptions {
  displayName: string;
  isTopNav: boolean;
  setUserProfileOpen: Dispatch<SetStateAction<boolean>>;
  setUserSettingsOpen: Dispatch<SetStateAction<boolean>>;
  setCompanyProfileOpen: (open: boolean) => void;
}

/** Render prop của menu người dùng trên shell: avatar, tên, và popover Hồ sơ / Cài đặt. */
export function useV2ShellUserMenuNode({
  displayName,
  isTopNav,
  setUserProfileOpen,
  setUserSettingsOpen,
  setCompanyProfileOpen,
}: UseV2ShellUserMenuNodeOptions) {
  const av = getShellInitials(displayName);

  return useCallback(
    ({ collapsed = false }: { collapsed?: boolean } = {}) => (
      <V2UserMenu
        side={isTopNav ? V2PopoverSide.BOTTOM : V2PopoverSide.TOP}
        align={isTopNav ? V2PopoverAlign.END : V2PopoverAlign.START}
        onOpenProfile={() => setUserProfileOpen(true)}
        onOpenSettings={() => setUserSettingsOpen(true)}
        onOpenCompanyProfile={() => setCompanyProfileOpen(true)}
      >
        <div
          className={cn(
            "flex items-center gap-2 px-1 py-[7px] rounded-lg hover:bg-accent/50 cursor-pointer transition-colors",
            collapsed ? "justify-center w-full" : "flex-1 min-w-0",
          )}
        >
          <div
            className={cn(
              "bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold flex-shrink-0",
              V2_IDENTITY_SIZE_CLASS,
              V2_IDENTITY_TEXT_SIZE_CLASS,
            )}
          >
            {av}
          </div>
          {!collapsed && (
            <>
              <V2Text
                as="span"
                variant="body-sm"
                truncate
                className="text-muted-fg font-medium flex-1 min-w-0 hidden sm:inline"
              >
                {displayName}
              </V2Text>
              <ChevronsUpDown className="w-3.5 h-3.5 text-faint flex-shrink-0 opacity-70 hidden sm:inline" />
            </>
          )}
        </div>
      </V2UserMenu>
    ),
    [
      av,
      displayName,
      isTopNav,
      setUserProfileOpen,
      setUserSettingsOpen,
      setCompanyProfileOpen,
    ],
  );
}
