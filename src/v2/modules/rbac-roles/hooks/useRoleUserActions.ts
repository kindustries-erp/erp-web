import * as React from "react";
import {
  selectCanImpersonate,
  useAuthStore,
} from "@/modules/auth/domain/authStore";
import {
  createUserKeys,
  usersV2Api,
  userViewVisibility,
  type UserModuleConfig,
} from "@/v2/core/users";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { useV2DockedDrawerSlots } from "@/v2/shared/hooks/useV2DockedDrawerSlots";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type { RoleUserSummary } from "../domain/entities/role";

export const rbacRolesUserConfig: UserModuleConfig = {
  api: usersV2Api,
  keys: createUserKeys(["v2-rbac-role-users"]),
  tableId: "erp-users-management-table",
  permissionCollection: V2ErpResource.ADMIN_USERS,
  requiredFields: [],
  viewVisibility: userViewVisibility,
};

type Translate = (key: string, fallback?: string) => string;

export function useRoleUserActions(t: Translate) {
  const canViewUser = useV2HasPermission({
    collection: V2ErpResource.ADMIN_USERS,
    action: V2ErpAction.READ,
  });
  const canManageUsers = useV2HasPermission({
    collection: V2ErpResource.ADMIN_USERS,
    action: V2ErpAction.MANAGE,
  });
  const canImpersonate = useAuthStore(selectCanImpersonate);
  const impersonateAction = useAuthStore((state) => state.impersonateAction);

  const {
    drawer: userDrawerId,
    setDrawer: setUserDrawerId,
    renderSlots: renderUserDrawers,
  } = useV2DockedDrawerSlots<string>((id) => `role-user:${id}`);
  const [impersonateTarget, setImpersonateTarget] =
    React.useState<RoleUserSummary | null>(null);
  const [impersonating, setImpersonating] = React.useState(false);

  const openUserDetail = React.useCallback(
    (userId: string) => {
      if (!canViewUser) return;
      setUserDrawerId(userId);
    },
    [canViewUser],
  );

  const requestImpersonate = React.useCallback(
    (user: RoleUserSummary) => {
      if (!canImpersonate) return;
      setImpersonateTarget(user);
    },
    [canImpersonate],
  );

  const confirmImpersonate = React.useCallback(async () => {
    if (!canImpersonate || !impersonateTarget?.id) return;
    setImpersonating(true);
    try {
      await impersonateAction(impersonateTarget.id);
      setImpersonateTarget(null);
    } catch (error) {
      const fallback = t(
        "v2.users.impersonate.error",
        "Không đăng nhập dưới quyền được",
      );
      useV2ToastStore.getState().showToast({
        variant: "destructive",
        title: fallback,
        description: extractV2ApiError(error, fallback),
      });
    } finally {
      setImpersonating(false);
    }
  }, [canImpersonate, impersonateAction, impersonateTarget, t]);

  return {
    canViewUser,
    canManageUsers,
    canImpersonate,
    userDrawerId,
    setUserDrawerId,
    renderUserDrawers,
    openUserDetail,
    impersonateTarget,
    setImpersonateTarget,
    requestImpersonate,
    impersonating,
    confirmImpersonate,
  };
}
