import { rolesV2Api } from "../api/rolesApi";
import {
  emptyRoleForm,
  type Role,
  type RoleFormValue,
} from "../domain/entities/role";
import type {
  PermissionMap,
  ResourceItem,
} from "../domain/entities/permission";
import type { SystemUserOption } from "../components/organisms/role-users-section";
import {
  EMPTY_ROLE_PERMISSION_META,
  buildInitialPermissionMap,
  extractRolePermissionMeta,
  type RolePermissionMeta,
} from "./RoleDrawer.helper";

export interface LoadedRoleDrawerData {
  resources: ResourceItem[];
  allUsers: SystemUserOption[];
  roleDetail: Role | null;
  form: RoleFormValue;
  permMap: PermissionMap;
  permMeta: RolePermissionMeta;
  userIds: string[];
}

export async function fetchRoleDrawerData(
  recordId: string | null,
): Promise<LoadedRoleDrawerData> {
  const [resResult, userResult] = await Promise.allSettled([
    rolesV2Api.getResources(),
    rolesV2Api.getAllUsers(),
  ]);
  const resources = resResult.status === "fulfilled" ? resResult.value : [];
  const allUsers = userResult.status === "fulfilled" ? userResult.value : [];

  if (!recordId) {
    return {
      resources,
      allUsers,
      roleDetail: null,
      form: emptyRoleForm(),
      permMap: buildInitialPermissionMap(resources, []),
      permMeta: EMPTY_ROLE_PERMISSION_META,
      userIds: [],
    };
  }

  const [detailResult, permsResult, usersResult] = await Promise.allSettled([
    rolesV2Api.get(recordId),
    rolesV2Api.getPermissions(recordId),
    rolesV2Api.getUsers(recordId),
  ]);
  const roleDetail =
    detailResult.status === "fulfilled" ? detailResult.value : null;
  const form: RoleFormValue = roleDetail
    ? { name: roleDetail.name ?? "", description: roleDetail.description ?? "" }
    : emptyRoleForm();
  const rolePerms = permsResult.status === "fulfilled" ? permsResult.value : [];
  const permMap = buildInitialPermissionMap(resources, rolePerms);
  const permMeta = extractRolePermissionMeta(resources, rolePerms);
  const userIds =
    usersResult.status === "fulfilled"
      ? usersResult.value.map((u) => u.id)
      : [];

  return { resources, allUsers, roleDetail, form, permMap, permMeta, userIds };
}
