import * as React from "react";
import { ROLE_TEMPLATES } from "../domain/data/roleTemplates.data";
import type {
  PermissionMap,
  ResourceItem,
} from "../domain/entities/permission";
import { emptyRoleForm, type RoleFormValue } from "../domain/entities/role";
import {
  fillTemplateForm,
  templatePermissions,
} from "../domain/rules/roleTemplate";
import {
  arePermissionMapsEqual,
  buildInitialPermissionMap,
} from "./RoleDrawer.helper";

interface RoleTemplateArgs {
  resources: ResourceItem[];
  permMap: PermissionMap;
  setPermMap: (map: PermissionMap) => void;
  setForm: React.Dispatch<React.SetStateAction<RoleFormValue>>;
  setBranches: (branchIds: string[]) => void;
  t: (key: string, fallback?: string) => string;
}

/** Áp vai trò mẫu vào form đang mở; chưa lưu thì chưa ghi gì lên server. */
export function useRoleTemplate({
  resources,
  permMap,
  setPermMap,
  setForm,
  setBranches,
  t,
}: RoleTemplateArgs) {
  const [templateKey, setTemplateKey] = React.useState<string | null>(null);
  const [branchIds, setBranchIds] = React.useState<string[]>([]);
  /** Mẫu đang chờ xác nhận thay quyền đã sửa tay; `undefined` là không chờ. */
  const [pending, setPending] = React.useState<string | null | undefined>();
  const applied = React.useRef<{ map: PermissionMap; form: RoleFormValue }>({
    map: {},
    form: emptyRoleForm(),
  });

  const apply = (key: string | null) => {
    const template = ROLE_TEMPLATES.find((item) => item.key === key);
    const map = buildInitialPermissionMap(
      resources,
      templatePermissions(template),
    );
    const previous = applied.current.form;
    const next: RoleFormValue = template
      ? {
          name: t(`v2.rbacRoles.templates.${template.key}.name`),
          description: t(`v2.rbacRoles.templates.${template.key}.description`),
        }
      : emptyRoleForm();
    applied.current = { map, form: next };
    setPermMap(map);
    setForm((form) => fillTemplateForm(form, previous, next));
    setTemplateKey(key);
    setPending(undefined);
  };

  const selectTemplate = (key: string | null) => {
    if (key === templateKey) return;
    if (arePermissionMapsEqual(permMap, applied.current.map)) apply(key);
    else setPending(key);
  };

  const selectBranches = (ids: string[]) => {
    setBranchIds(ids);
    setBranches(ids);
  };

  return {
    templateKey,
    branchRequired: !!ROLE_TEMPLATES.find((item) => item.key === templateKey)
      ?.branchRequired,
    selectTemplate,
    branchIds,
    selectBranches,
    confirming: pending !== undefined,
    confirmReplace: () => {
      if (pending !== undefined) apply(pending);
    },
    cancelReplace: () => setPending(undefined),
  };
}
