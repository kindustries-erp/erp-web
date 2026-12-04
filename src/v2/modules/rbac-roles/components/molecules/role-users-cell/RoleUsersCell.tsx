import * as React from "react";
import { Eye, LogIn, Users } from "lucide-react";
import { canImpersonateUser } from "@/v2/core/users";
import {
  V2Badge,
  V2BadgeSize,
  V2BadgeVariant,
} from "@/v2/shared/components/atoms/v2-badge";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Tooltip } from "@/v2/shared/components/atoms/v2-tooltip";
import {
  V2MultiUsers,
  type V2MultiUserItem,
} from "@/v2/shared/components/molecules/v2-multi-users";
import type { RoleUserSummary } from "../../../domain/entities/role";

interface RoleUsersCellProps {
  users?: RoleUserSummary[] | number;
  t: (key: string, fallback?: string) => string;
  canImpersonate?: boolean;
  onViewUser?: (userId: string) => void;
  onImpersonateUser?: (user: RoleUserSummary) => void;
}

export const RoleUsersCell: React.FC<RoleUsersCellProps> = ({
  users,
  t,
  canImpersonate = false,
  onViewUser,
  onImpersonateUser,
}) => {
  if (typeof users === "number") {
    if (users <= 0) {
      return (
        <V2Text variant="caption" className="text-muted-foreground/60">
          —
        </V2Text>
      );
    }
    return (
      <V2Badge
        variant={V2BadgeVariant.OUTLINE}
        size={V2BadgeSize.SM}
        className="gap-1 font-medium text-[11px] h-5 px-2 border-border bg-muted/30 text-foreground/85"
      >
        <Users className="h-3 w-3 text-muted-foreground" />
        <V2Text
          as="span"
          variant="caption"
          className="text-[11px] leading-none"
        >
          {users} {t("v2.rbacRoles.users.countUnit", "người dùng")}
        </V2Text>
      </V2Badge>
    );
  }

  const rawList = Array.isArray(users)
    ? users.filter((u) => u && (u.email || u.id))
    : [];

  const userByKey = new Map<string, RoleUserSummary>();
  const items: V2MultiUserItem[] = rawList.map((u, idx) => {
    const key = u.id || u.email || String(idx);
    userByKey.set(key, u);
    return {
      id: key,
      name:
        [u.first_name, u.last_name].filter(Boolean).join(" ").trim() || null,
      email: u.email,
    };
  });

  const viewLabel = t("v2.users.actions.view", "Xem chi tiết");
  const impersonateLabel = t(
    "v2.users.actions.impersonate",
    "Đăng nhập dưới quyền",
  );

  const renderItemActions =
    onViewUser || (canImpersonate && onImpersonateUser)
      ? (item: V2MultiUserItem) => {
          const raw = userByKey.get(item.id);
          const userId = raw?.id;
          const allowView = Boolean(onViewUser && userId);
          const allowImpersonate = Boolean(
            onImpersonateUser &&
            raw &&
            raw.id &&
            canImpersonateUser(canImpersonate, {
              email: raw.email ?? "",
              status: raw.status ?? "",
            }),
          );
          if (!allowView && !allowImpersonate) return null;

          return (
            <>
              {allowView && userId && (
                <V2Tooltip content={viewLabel} side="top">
                  <V2Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={viewLabel}
                    className="h-11 w-11 sm:h-5 sm:w-5 text-muted-foreground hover:text-foreground"
                    onClick={(e) => {
                      e.stopPropagation();
                      onViewUser?.(userId);
                    }}
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </V2Button>
                </V2Tooltip>
              )}
              {allowImpersonate && raw && (
                <V2Tooltip content={impersonateLabel} side="top">
                  <V2Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={impersonateLabel}
                    className="h-11 w-11 sm:h-5 sm:w-5 text-muted-foreground hover:text-foreground"
                    onClick={(e) => {
                      e.stopPropagation();
                      onImpersonateUser?.(raw);
                    }}
                  >
                    <LogIn className="h-3.5 w-3.5" />
                  </V2Button>
                </V2Tooltip>
              )}
            </>
          );
        }
      : undefined;

  return (
    <V2MultiUsers
      users={items}
      size="xs"
      popoverTitle={t("v2.rbacRoles.users.popoverTitle", "Người dùng được gán")}
      searchPlaceholder={t(
        "v2.rbacRoles.users.popoverSearchPlaceholder",
        "Lọc theo tên hoặc email...",
      )}
      emptySearchText={t(
        "v2.rbacRoles.users.popoverEmpty",
        "Không có người dùng phù hợp",
      )}
      countUnit={t("v2.rbacRoles.users.countUnit", "người dùng")}
      renderItemActions={renderItemActions}
    />
  );
};
