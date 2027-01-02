import { V2StandardDrawer } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2DrawerHistoryTab } from "@/v2/shared/components/molecules/v2-drawer-history-tab";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { RoleTemplatePicker } from "../components/molecules/role-template-picker";
import { RoleFormSections } from "../components/organisms/role-form";
import {
  RoleBranchScopeContext,
  RolePermissionsMatrix,
} from "../components/organisms/role-permissions-matrix";
import { RoleUsersSection } from "../components/organisms/role-users-section";
import type { RoleDrawerProps } from "./RoleDrawer.hook";
import { useRoleDrawer } from "./RoleDrawer.hook";

export function RoleDrawer(props: RoleDrawerProps) {
  const { t } = useV2Translation();
  const state = useRoleDrawer(props);

  const title = state.creating
    ? t("v2.rbacRoles.form.create", "Thêm vai trò mới")
    : state.viewing
      ? t("v2.rbacRoles.form.detail", "Chi tiết vai trò")
      : t("v2.rbacRoles.form.edit", "Chỉnh sửa vai trò");

  const drawerTabs = [
    {
      key: "permissions",
      label: t("v2.rbacRoles.tabs.permissions", "Phân quyền"),
      hideRightPanel: false,
    },
    {
      key: "history",
      label: t("v2.rbacRoles.tabs.history", "Lịch sử"),
      hideRightPanel: true,
    },
  ];

  return (
    <>
      <V2StandardDrawer
        id={`role-${props.recordId ?? "new"}`}
        open={props.open}
        onClose={props.onClose}
        mode={state.creating ? "edit" : state.mode}
        onToggleEdit={
          state.viewing && props.canUpdate
            ? () => state.setMode("edit")
            : undefined
        }
        onCancelEdit={
          !state.creating && !state.viewing ? state.cancelEdit : undefined
        }
        title={title}
        subtitle={state.form.name || undefined}
        layout="2-columns"
        size="xl"
        loading={state.loading}
        confirmOnClose={state.dirty && !state.viewing}
        tabs={drawerTabs}
        activeTabKey={state.activeTab}
        onTabChange={state.setActiveTab}
        mobileRightPanelFirst={state.creating}
        rightPanel={
          state.activeTab === "permissions" ? (
            <div className="flex flex-col w-full">
              {state.creating && (
                <RoleTemplatePicker
                  templateKey={state.template.templateKey}
                  onTemplateChange={state.template.selectTemplate}
                  branchOptions={state.branchScopeContext.options}
                  branchIds={state.template.branchIds}
                  branchRequired={state.template.branchRequired}
                  branchError={state.errorField === "branch"}
                  onBranchChange={state.template.selectBranches}
                  disabled={state.loading || state.saving}
                />
              )}
              <RoleFormSections
                form={state.form}
                viewing={state.viewing}
                errorField={state.errorField}
                errorMessage={t("v2.rbacRoles.form.required")}
                t={t}
                setField={state.setField}
              />
              <RoleUsersSection
                viewing={state.viewing}
                loading={state.loading}
                selectedUserIds={state.selectedUserIds}
                allUsers={state.allUsers}
                onUsersChange={state.setSelectedUserIds}
                t={t}
              />
            </div>
          ) : undefined
        }
        actions={
          state.viewing
            ? [
                {
                  label: t("v2.common.close", "Đóng"),
                  onClick: props.onClose,
                  variant: "outline",
                },
              ]
            : [
                {
                  label: t("v2.common.cancel", "Hủy"),
                  onClick: state.cancelEdit,
                  variant: "outline",
                  disabled: state.saving,
                },
                {
                  label: t("v2.common.save", "Lưu"),
                  onClick: state.submit,
                  primary: true,
                  loading: state.saving,
                  disabled: state.saving || state.loading,
                },
              ]
        }
      >
        {state.activeTab === "permissions" ? (
          <RoleBranchScopeContext.Provider value={state.branchScopeContext}>
            <RolePermissionsMatrix
              permMap={state.permMap}
              setPermMap={state.setPermMap}
              resources={state.resources}
              loading={state.loading}
              error={null}
              isView={state.viewing}
              isWildcard={state.isWildcard}
              onReload={state.reload}
              t={t}
            />
          </RoleBranchScopeContext.Provider>
        ) : (
          <V2DrawerHistoryTab
            items={state.historyItems}
            loading={state.loading}
            title={t("v2.rbacRoles.history.title", "Lịch sử thay đổi vai trò")}
            emptyMessage={t(
              "v2.rbacRoles.history.empty",
              "Chưa có bản ghi lịch sử nào",
            )}
          />
        )}
      </V2StandardDrawer>
      <V2ConfirmModal
        open={state.template.confirming}
        onOpenChange={(v) => !v && state.template.cancelReplace()}
        title={t("v2.rbacRoles.template.overwriteTitle")}
        message={t("v2.rbacRoles.template.overwriteMessage")}
        confirmLabel={t("v2.rbacRoles.template.overwriteConfirm")}
        cancelLabel={t("v2.rbacRoles.template.overwriteCancel")}
        variant="danger"
        className="z-[700]"
        overlayClassName="z-[699]"
        onConfirm={state.template.confirmReplace}
        onCancel={state.template.cancelReplace}
      />
      <V2ConfirmModal
        open={state.showDiscardConfirm}
        onOpenChange={(v) => !v && state.cancelDiscard()}
        title={t("v2.drawer.closeConfirmTitle", "Xác nhận đóng biểu mẫu")}
        message={t(
          "v2.drawer.closeConfirmDesc",
          "Biểu mẫu đang ở chế độ chỉnh sửa. Bạn có chắc chắn muốn đóng và hủy các thay đổi chưa lưu?",
        )}
        confirmLabel={t("v2.drawer.closeWithoutSaving", "Đóng không lưu")}
        cancelLabel={t("v2.drawer.continueEdit", "Tiếp tục chỉnh sửa")}
        variant="danger"
        className="z-[700]"
        overlayClassName="z-[699]"
        onConfirm={state.confirmDiscard}
        onCancel={state.cancelDiscard}
      />
    </>
  );
}
