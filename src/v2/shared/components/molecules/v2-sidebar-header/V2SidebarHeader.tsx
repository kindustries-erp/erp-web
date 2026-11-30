import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { V2_IDENTITY_SIZE_CLASS } from "@/v2/shared/constants";
import { V2Image } from "@/v2/shared/components/atoms/v2-image";
import { V2SidebarLogo } from "@/v2/shared/components/atoms/v2-sidebar-logo";
import { V2SidebarToggleBtn } from "@/v2/shared/components/atoms/v2-sidebar-toggle-btn";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2SidebarHeaderProps } from "./V2SidebarHeader.type";

export const V2SidebarHeader: React.FC<V2SidebarHeaderProps> = ({
  appName,
  logoUrl,
  isCollapsed = false,
  onToggle,
  onClickLogo,
  className,
  ...props
}) => {
  const { t } = useV2Translation();
  const displayAppName = appName ?? t("v2.sidebar.appName", "ERP");

  return (
    <div
      data-testid="v2-sidebar-header"
      className={cn(
        "sidebar-header flex h-12 flex-shrink-0 items-center border-b border-[color:var(--sidebar-divider,var(--border))] transition-all duration-200 select-none",
        isCollapsed ? "justify-center px-0" : "gap-2 px-[10px]",
        className,
      )}
      {...props}
    >
      {isCollapsed ? (
        <>
          <div
            onClick={onClickLogo}
            title={displayAppName}
            className={cn(
              "flex items-center justify-center transition-opacity",
              onClickLogo && "cursor-pointer hover:opacity-80",
            )}
          >
            <V2Image
              src={logoUrl}
              alt={displayAppName}
              className={cn(
                "rounded-lg object-contain bg-background border border-border/60",
                V2_IDENTITY_SIZE_CLASS,
              )}
              containerClassName="flex-shrink-0"
              fallbackIcon={<V2SidebarLogo />}
            />
          </div>
          <V2SidebarToggleBtn isCollapsed={true} floating onClick={onToggle} />
        </>
      ) : (
        <>
          <div
            onClick={onClickLogo}
            className={cn(
              "sidebar-logo-wrap flex flex-1 min-w-0 items-center gap-2 overflow-hidden transition-all duration-200",
              onClickLogo && "cursor-pointer hover:opacity-80",
            )}
          >
            <V2Image
              src={logoUrl}
              alt={displayAppName}
              className={cn(
                "rounded-lg object-contain bg-background border border-border/60",
                V2_IDENTITY_SIZE_CLASS,
              )}
              containerClassName="flex-shrink-0"
              fallbackIcon={<V2SidebarLogo />}
            />
            <div className="flex-1 min-w-0 overflow-hidden">
              <V2Text
                variant="body"
                weight="semibold"
                truncate={2}
                className="text-[13px] leading-[1.2] text-foreground font-semibold"
              >
                {displayAppName}
              </V2Text>
            </div>
          </div>

          <V2SidebarToggleBtn isCollapsed={false} onClick={onToggle} />
        </>
      )}
    </div>
  );
};
