import { rolesV2Api } from "../api/rolesApi";
import type { RoleFormValue } from "../domain/entities/role";

interface SaveRoleInput {
  recordId: string | null;
  form: RoleFormValue;
  permissions: { resource: string; action: string; conditions?: unknown }[];
  userIds: string[];
}

/** Lưu vai trò, rồi thay toàn bộ quyền và người dùng được gán. */
export async function saveRole({
  recordId,
  form,
  permissions,
  userIds,
}: SaveRoleInput): Promise<void> {
  let roleId = recordId;
  if (roleId) await rolesV2Api.update(roleId, form);
  else roleId = (await rolesV2Api.create(form)).id;
  if (!roleId) return;
  await Promise.all([
    rolesV2Api.savePermissions(roleId, permissions),
    rolesV2Api.saveUsers(roleId, userIds),
  ]);
}
