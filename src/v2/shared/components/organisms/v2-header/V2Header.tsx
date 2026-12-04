import * as React from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/v2/shared/utils/cn";
import { V2_IDENTITY_SIZE_CLASS } from "@/v2/shared/constants";
import {
  V2Button,
  V2Image,
  V2SidebarLogo,
  V2Text,
} from "@/v2/shared/components/atoms";
import { Badge } from "@/v2/shared/ui";
import { V2Breadcrumb } from "@/v2/shared/components/molecules/v2-breadcrumb";
import { V2UserBadge } from "@/v2/shared/components/molecules/v2-user-badge";
import { V2LanguageSwitcher } from "@/v2/shared/components/molecules/v2-language-switcher";
import { V2ImpersonationBanner } from "@/v2/shared/components/molecules/v2-impersonation-banner";
import { V2HeaderProps } from "./V2Header.type";

export const V2Header: React.FC<V2HeaderProps> = ({
  title,
  breadcrumbs = [],
  userName = "Admin",
  userRole,
  tenantName,
  branchName,
  logoUrl,
  onClickLogo,
  onBranchClick,
  showLanguageSwitcher = false,
  userMenuNode,
  notificationNode,
  appearanceNode,
  mobileMenuNode,
  className,
  ...props
}) => {
  const resolvedUserMenuNode =
    typeof userMenuNode === "function"
      ? userMenuNode({ collapsed: false })
      : userMenuNode;

  return (
    <header
      data-testid="v2-header"
      className={cn(
        "flex min-h-[44px] h-12 sm:h-14 w-full shrink-0 items-center justify-between border-b border-border bg-card/80 px-2 sm:px-4 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md select-none gap-1.5 sm:gap-2",
        className,
      )}
      {...props}
    >
      {/* ── Left on mobile (order-1): Company logo trigger only ── */}
      {onClickLogo && (
        <div className="order-1 sm:hidden flex items-center shrink-0">
          <V2Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClickLogo}
            aria-label={tenantName || branchName || "Company Profile"}
            data-testid="mobile-company-logo-btn"
            className="min-h-[44px] min-w-[44px] h-11 w-11 p-1 rounded-lg shrink-0 touch-manipulation active:scale-[0.98]"
          >
            <V2Image
              src={logoUrl}
              alt={tenantName || branchName || "Company Logo"}
              className={cn(
                "rounded-lg object-contain bg-background border border-border/60",
                V2_IDENTITY_SIZE_CLASS,
              )}
              containerClassName="flex items-center justify-center"
              fallbackIcon={<V2SidebarLogo />}
            />
          </V2Button>
        </div>
      )}

      {/* ── Breadcrumbs or Title: Last item on mobile (order-2), full breadcrumbs on desktop (order-1) ── */}
      <div className="flex order-2 sm:order-1 items-center gap-1.5 sm:gap-2 min-w-0 flex-1 overflow-hidden">
        {breadcrumbs.length > 0 ? (
          <V2Breadcrumb items={breadcrumbs} mobileMode="last-only" />
        ) : title ? (
          <V2Text
            as="h1"
            variant="body-sm"
            weight="semibold"
            className="sm:text-lg tracking-tight text-foreground truncate"
          >
            {title}
          </V2Text>
        ) : (
          <Badge
            variant="outline"
            className="gap-1 text-[11px] font-medium text-primary shrink-0"
          >
            <Sparkles size={12} />
            <V2Text
              as="span"
              variant="caption"
              className="text-inherit font-inherit"
            >
              ERP V2 Beta
            </V2Text>
          </Badge>
        )}
      </div>

      {/* ── Right Actions: Notification bell, Impersonation banner, Language Switcher (order-3 on mobile, order-2 on desktop) ── */}
      <div className="order-3 sm:order-2 flex items-center gap-1 shrink-0 justify-end">
        <V2ImpersonationBanner compact />
        {mobileMenuNode}
        {appearanceNode}
        {notificationNode}
        {showLanguageSwitcher && (
          <div className="hidden sm:block">
            <V2LanguageSwitcher />
          </div>
        )}
      </div>

      {/* ── Right-most on mobile (order-4) & desktop (order-3): User Avatar / Menu ── */}
      <div className="order-4 sm:order-3 flex items-center shrink-0">
        {resolvedUserMenuNode ? (
          resolvedUserMenuNode
        ) : (
          <V2UserBadge
            name={userName}
            role={userRole}
            tenantName={tenantName || branchName}
            avatarUrl={logoUrl}
            onClick={onBranchClick}
            className={cn(
              "shrink-0 min-w-0 max-w-full",
              onBranchClick && "cursor-pointer active:scale-95 transition-all",
            )}
          />
        )}
      </div>
    </header>
  );
};
