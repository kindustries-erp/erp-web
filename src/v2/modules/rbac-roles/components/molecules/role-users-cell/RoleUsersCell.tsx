import * as React from "react";
import { Users } from "lucide-react";
import {
  V2Badge,
  V2BadgeSize,
  V2BadgeVariant,
} from "@/v2/shared/components/atoms/v2-badge";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2MultiUsers,
  type V2MultiUserItem,
} from "@/v2/shared/components/molecules/v2-multi-users";
import type { RoleUserSummary } from "../../../domain/entities/role";

interface RoleUsersCellProps {
  users?: RoleUserSummary[] | number;
  t: (key: string, fallback?: string) => string;
}

export const RoleUsersCell: React.FC<RoleUsersCellProps> = ({ users, t }) => {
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

  const items: V2MultiUserItem[] = Array.isArray(users)
    ? users
        .filter((u) => u && (u.email || u.id))
        .map((u, idx) => ({
          id: u.id || u.email || String(idx),
          name:
            [u.first_name, u.last_name].filter(Boolean).join(" ").trim() ||
            null,
          email: u.email,
        }))
    : [];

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
    />
  );
};
