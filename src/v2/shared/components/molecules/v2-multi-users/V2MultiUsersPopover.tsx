import * as React from "react";
import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2UserAvatar } from "@/v2/shared/components/atoms/v2-user-avatar";
import type { V2MultiUserItem } from "./V2MultiUsers.type";

interface V2MultiUsersPopoverProps {
  totalCount: number;
  filtered: V2MultiUserItem[];
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  emptySearchText: string;
  renderItemActions?: (user: V2MultiUserItem) => React.ReactNode;
}

export const V2MultiUsersPopover: React.FC<V2MultiUsersPopoverProps> = ({
  totalCount,
  filtered,
  search,
  onSearchChange,
  searchPlaceholder,
  emptySearchText,
  renderItemActions,
}) => (
  <div
    className="w-72 max-w-full flex flex-col gap-2"
    onClick={(e) => e.stopPropagation()}
  >
    {totalCount > 5 && (
      <V2Input
        variant="search"
        size="xs"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder={searchPlaceholder}
      />
    )}
    <div className="max-h-[220px] overflow-y-auto space-y-1">
      {filtered.length === 0 ? (
        <V2Text
          variant="caption"
          color="muted"
          className="block py-4 text-center"
        >
          {emptySearchText}
        </V2Text>
      ) : (
        filtered.map((u) => {
          const actions = renderItemActions?.(u);
          return (
            <div
              key={u.id}
              className="flex items-center gap-2 rounded-md py-1 hover:bg-muted/40"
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
              {actions && (
                <div className="inline-flex shrink-0 items-center gap-0">
                  {actions}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  </div>
);
