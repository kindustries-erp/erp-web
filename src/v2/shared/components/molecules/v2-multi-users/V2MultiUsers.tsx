import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Tooltip } from "@/v2/shared/components/atoms/v2-tooltip";
import {
  V2UserAvatar,
  type V2UserAvatarSize,
} from "@/v2/shared/components/atoms/v2-user-avatar";
import { V2Popover } from "@/v2/shared/components/molecules/v2-popover";
import { filterMultiUsers, formatUserTooltip } from "./V2MultiUsers.helper";
import { V2MultiUsersPopover } from "./V2MultiUsersPopover";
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
  renderItemActions,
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
    const singleActions = renderItemActions?.(single);

    return (
      <div
        className={cn(
          "flex items-center justify-between gap-2 max-w-full min-w-0",
          className,
        )}
      >
        <V2Tooltip content={formatUserTooltip(single)} side="bottom">
          <div className="inline-flex items-center gap-2 min-w-0 flex-1">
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
        {singleActions && (
          <div className="inline-flex shrink-0 items-center gap-0">
            {singleActions}
          </div>
        )}
      </div>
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
      <div className="inline-flex items-center -space-x-1.5">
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
      </div>
      {showCount && (
        <V2Text variant="caption" className="text-muted-foreground text-xs">
          {users.length}
        </V2Text>
      )}
    </V2Button>
  );

  return (
    <V2Popover
      trigger={trigger}
      content={
        <V2MultiUsersPopover
          totalCount={users.length}
          filtered={filtered}
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder={searchPlaceholder}
          emptySearchText={emptySearchText}
          renderItemActions={renderItemActions}
        />
      }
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
