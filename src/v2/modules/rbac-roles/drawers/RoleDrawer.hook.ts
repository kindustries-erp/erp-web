import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type { DrawerAuditItem } from "@/v2/shared/components/molecules/v2-drawer-history-tab";
import { rolesKeys } from "../api/queries/rolesKeys";
import {
  emptyRoleForm,
  type Role,
  type RoleFormValue,
} from "../domain/entities/role";
import type {
  PermissionMap,
  ResourceItem,
} from "../domain/entities/permission";
import { isRoleFormDirty, validateRoleForm } from "../domain/rules/roleRules";
import type { SystemUserOption } from "../components/organisms/role-users-section";
import {
  EMPTY_ROLE_PERMISSION_META,
  arePermissionMapsEqual,
  areUserIdListsEqual,
  buildRoleHistoryItems,
  serializePermissionsMap,
  type RolePermissionMeta,
} from "./RoleDrawer.helper";
import { fetchRoleDrawerData } from "./RoleDrawer.load";
import { useRoleDrawerBranchScope } from "./RoleDrawer.branchScope.hook";
import { saveRole } from "./RoleDrawer.save";
import { useRoleTemplate } from "./RoleDrawer.template.hook";

export interface RoleDrawerProps {
  open: boolean;
  recordId: string | null;
  mode: "view" | "edit";
  canUpdate: boolean;
  onClose: () => void;
}

export function useRoleDrawer(props: RoleDrawerProps) {
  const { t } = useV2Translation();
  const queryClient = useQueryClient();
  const [mode, setMode] = React.useState(props.mode);
  const [activeTab, setActiveTab] = React.useState<string>("permissions");
  const [roleDetail, setRoleDetail] = React.useState<Role | null>(null);
  const [form, setForm] = React.useState<RoleFormValue>(emptyRoleForm);
  const [initialForm, setInitialForm] =
    React.useState<RoleFormValue>(emptyRoleForm);
  const [permMap, setPermMap] = React.useState<PermissionMap>({});
  const [initialPermMap, setInitialPermMap] = React.useState<PermissionMap>({});
  const [permMeta, setPermMeta] = React.useState<RolePermissionMeta>(
    EMPTY_ROLE_PERMISSION_META,
  );
  const [resources, setResources] = React.useState<ResourceItem[]>([]);
  const [selectedUserIds, setSelectedUserIds] = React.useState<string[]>([]);
  const [initialUserIds, setInitialUserIds] = React.useState<string[]>([]);
  const [allUsers, setAllUsers] = React.useState<SystemUserOption[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [errorField, setErrorField] = React.useState<string | null>(null);
  const [showDiscardConfirm, setShowDiscardConfirm] = React.useState(false);

  const branchScope = useRoleDrawerBranchScope(props.open);
  const template = useRoleTemplate({
    resources,
    permMap,
    setPermMap,
    setForm,
    setBranches: branchScope.setAll,
    t,
  });
  const creating = !props.recordId;
  const viewing = mode === "view" && !creating;

  React.useEffect(() => setMode(props.mode), [props.mode, props.open]);

  const loadData = React.useCallback(async () => {
    if (!props.open) return;
    setLoading(true);
    try {
      const data = await fetchRoleDrawerData(props.recordId);
      setResources(data.resources);
      setAllUsers(data.allUsers);
      setRoleDetail(data.roleDetail);
      setForm(data.form);
      setInitialForm(data.form);
      setPermMap(data.permMap);
      setInitialPermMap(data.permMap);
      setPermMeta(data.permMeta);
      branchScope.load(data.permMeta.conditions);
      setSelectedUserIds(data.userIds);
      setInitialUserIds(data.userIds);
    } finally {
      setLoading(false);
    }
  }, [props.open, props.recordId, branchScope.load]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const setField = <K extends keyof RoleFormValue>(
    key: K,
    val: RoleFormValue[K],
  ) => setForm((prev) => ({ ...prev, [key]: val }));

  const submit = async () => {
    const permissions = serializePermissionsMap(permMap, permMeta);
    const needsBranch =
      creating && template.branchRequired && branchScope.isOpen(permissions);
    const missing = validateRoleForm(form) ?? (needsBranch ? "branch" : null);
    if (missing) {
      setErrorField(missing);
      useV2ToastStore.getState().showToast({
        variant: "destructive",
        title: t("v2.rbacRoles.form.missingInfo", "Thiếu thông tin"),
        description:
          missing === "branch"
            ? t("v2.rbacRoles.template.branchRequired")
            : t("v2.rbacRoles.form.required", "Tên vai trò là bắt buộc"),
      });
      return;
    }
    setErrorField(null);
    setSaving(true);
    try {
      await saveRole({
        recordId: props.recordId,
        form,
        permissions: branchScope.apply(permissions),
        userIds: selectedUserIds,
      });
      await queryClient.invalidateQueries({ queryKey: rolesKeys.all });
      useV2ToastStore.getState().showToast({
        variant: "success",
        title: t("v2.rbacRoles.form.saveSuccess", "Đã lưu thành công"),
      });
      props.onClose();
    } catch (e) {
      useV2ToastStore.getState().showToast({
        variant: "destructive",
        title: t("v2.rbacRoles.form.saveError", "Không thể lưu dữ liệu"),
        description: extractV2ApiError(e, "Lỗi lưu dữ liệu"),
      });
    } finally {
      setSaving(false);
    }
  };

  const historyItems = React.useMemo<DrawerAuditItem[]>(
    () => buildRoleHistoryItems(roleDetail, form.name),
    [roleDetail, form.name],
  );

  const dirty = React.useMemo(
    () =>
      isRoleFormDirty(form, initialForm) ||
      !arePermissionMapsEqual(permMap, initialPermMap) ||
      branchScope.dirty ||
      !areUserIdListsEqual(selectedUserIds, initialUserIds),
    [
      form,
      initialForm,
      permMap,
      initialPermMap,
      selectedUserIds,
      initialUserIds,
      branchScope.dirty,
    ],
  );

  const requestClose = React.useCallback(() => {
    if (dirty && !viewing) setShowDiscardConfirm(true);
    else props.onClose();
  }, [dirty, viewing, props]);

  const resetEdits = React.useCallback(() => {
    setForm(initialForm);
    setPermMap(initialPermMap);
    setSelectedUserIds(initialUserIds);
    branchScope.reset();
    setErrorField(null);
  }, [initialForm, initialPermMap, initialUserIds, branchScope.reset]);

  const cancelEdit = React.useCallback(() => {
    if (creating) {
      requestClose();
      return;
    }
    if (dirty) setShowDiscardConfirm(true);
    else {
      resetEdits();
      setMode("view");
    }
  }, [creating, dirty, requestClose, resetEdits]);

  const confirmDiscard = React.useCallback(() => {
    setShowDiscardConfirm(false);
    resetEdits();
    if (creating) props.onClose();
    else setMode("view");
  }, [creating, props, resetEdits]);

  const cancelDiscard = React.useCallback(
    () => setShowDiscardConfirm(false),
    [],
  );

  return {
    mode,
    setMode,
    activeTab,
    setActiveTab,
    form,
    setField,
    permMap,
    setPermMap,
    isWildcard: permMeta.isWildcard,
    branchScopeContext: branchScope.context,
    template,
    resources,
    selectedUserIds,
    setSelectedUserIds,
    allUsers,
    loading,
    saving,
    errorField,
    creating,
    viewing,
    dirty,
    showDiscardConfirm,
    requestClose,
    cancelEdit,
    confirmDiscard,
    cancelDiscard,
    historyItems,
    reload: loadData,
    submit,
  };
}
