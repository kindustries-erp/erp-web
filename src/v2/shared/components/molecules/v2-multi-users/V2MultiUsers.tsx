import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Tooltip } from "@/v2/shared/components/atoms/v2-tooltip";
import {
  V2UserAvatar,
  type V2UserAvatarSize,
} from "@/v2/shared/components/atoms/v2-user-avatar";
import { V2Popover } from "@/v2/shared/components/molecules/v2-popover";
import { filterMultiUsers, formatUserTooltip } from "./V2MultiUsers.helper";
import type { V2MultiUsersProps } from "./V2MultiUsers.type";

const PLUS_SIZE_CLASSES: Record<V2UserAvatarSize, string> = {
  xs: "h-5 w-5 text-[9px]",
  sm: "h-6 w-6 text-[10px]",
  md: "h-8 w-8 text-xs",
  lg: "h-10 w-10 text-sm",
};

export const V2MultiUsers: React.FC<V2MultiUsersProps> = ({
  users,
  size = "sm",
  emptyFallback,
  popoverTitle = "Danh sách người dùng",
  searchPlaceholder = "Tìm theo tên hoặc email...",
  emptySearchText = "Không có người dùng phù hợp",
  countUnit = "người dùng",
  showCount = false,
  className,
}) => {
  const [search, setSearch] = React.useState("");

  if (users.length === 0) {
    return (
      emptyFallback ?? (
        <V2Text variant="caption" className="text-muted-foreground/60">
          —
        </V2Text>
      )
    );
  }

  if (users.length === 1) {
    const single = users[0];
    const display = single.email || single.name || single.id;
    return (
      <V2Tooltip content={formatUserTooltip(single)} side="bottom">
        <div
          className={cn(
            "inline-flex items-center gap-2 max-w-full min-w-0",
            className,
          )}
        >
          <V2UserAvatar
            name={single.name}
            email={single.email}
            avatarUrl={single.avatarUrl}
            size={size}
          />
          <V2Text
            variant="caption"
            truncate
            className="text-foreground/85 text-xs"
          >
            {display}
          </V2Text>
        </div>
      </V2Tooltip>
    );
  }

  const hasOverflowPlus = users.length >= 3;
  const visibleAvatars = hasOverflowPlus ? users.slice(0, 2) : users;
  const filtered = filterMultiUsers(users, search);

  const trigger = (
    <V2Button
      type="button"
      variant="ghost"
      onClick={(e) => e.stopPropagation()}
      aria-label={`${users.length} ${countUnit}`}
      className={cn(
        "h-auto gap-2 rounded-full py-0.5 px-0.5 pr-1 hover:bg-muted/50",
        className,
      )}
    >
      <span className="inline-flex items-center -space-x-1.5">
        {visibleAvatars.map((u) => (
          <V2UserAvatar
            key={u.id}
            name={u.name}
            email={u.email}
            avatarUrl={u.avatarUrl}
            size={size}
            stacked
            tooltip={formatUserTooltip(u)}
          />
        ))}
        {hasOverflowPlus && (
          <V2Tooltip content={`${users.length} ${countUnit}`} side="bottom">
            <V2Text
              as="span"
              variant="caption"
              weight="semibold"
              data-testid="v2-multi-users-plus"
              className={cn(
                "inline-flex shrink-0 items-center justify-center rounded-full bg-muted text-foreground border border-border ring-2 ring-background shadow-xs",
                PLUS_SIZE_CLASSES[size],
              )}
            >
              +{users.length - 2}
            </V2Text>
          </V2Tooltip>
        )}
      </span>
      {showCount && (
        <V2Text variant="caption" className="text-muted-foreground text-xs">
          {users.length}
        </V2Text>
      )}
    </V2Button>
  );

  const popoverContent = (
    <div
      className="w-72 flex flex-col gap-2 p-2.5"
      onClick={(e) => e.stopPropagation()}
    >
      {users.length > 5 && (
        <V2Input
          variant="search"
          size="xs"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={searchPlaceholder}
        />
      )}
      <div className="max-h-[220px] overflow-y-auto space-y-1 pr-0.5">
        {filtered.length === 0 ? (
          <V2Text
            variant="caption"
            color="muted"
            className="block py-4 text-center"
          >
            {emptySearchText}
          </V2Text>
        ) : (
          filtered.map((u) => (
            <div
              key={u.id}
              className="flex items-center gap-2 rounded-md px-1.5 py-1 hover:bg-muted/40"
            >
              <V2UserAvatar
                name={u.name}
                email={u.email}
                avatarUrl={u.avatarUrl}
                size="sm"
              />
              <div className="flex flex-col min-w-0 flex-1">
                {u.name && (
                  <V2Text
                    variant="caption"
                    weight="medium"
                    truncate
                    className="text-foreground leading-tight"
                  >
                    {u.name}
                  </V2Text>
                )}
                <V2Text
                  variant="caption"
                  truncate
                  className="text-[11px] text-muted-foreground leading-tight"
                >
                  {u.email || u.id}
                </V2Text>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <V2Popover
      trigger={trigger}
      content={popoverContent}
      side="bottom"
      align="start"
      hideCloseButton
      title={`${popoverTitle} (${users.length})`}
      onOpenChange={(open) => {
        if (!open) setSearch("");
      }}
    />
  );
};

V2MultiUsers.displayName = "V2MultiUsers";
