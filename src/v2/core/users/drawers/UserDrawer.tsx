import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2StandardDrawer } from "@/v2/shared/components";
import { V2DrawerHistoryTab } from "@/v2/shared/components/molecules/v2-drawer-history-tab";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { UserStatusBadge } from "../components/molecules/user-status-badge";
import { UserFormSections } from "../components/organisms/user-form";
import { UserSecuritySection } from "../components/organisms/user-security";
import type { UserDrawerProps } from "./UserDrawer.type";
import { useUserDrawer } from "./UserDrawer.hook";
import {
  buildUserDrawerActionGroups,
  buildUserDrawerFooterActions,
  buildUserDrawerTabs,
  UserDrawerImpersonateModal,
  useUserDrawerImpersonate,
} from "./userDrawerActions";

export function UserDrawer(props: UserDrawerProps) {
  const { t } = useV2Translation();
  const state = useUserDrawer(props);
  const impersonate = useUserDrawerImpersonate(
    props.recordId ?? null,
    state.form.email,
    state.form.status,
    t,
  );

  const title = state.creating
    ? t("v2.users.form.create", "Tạo tài khoản")
    : state.viewing
      ? t("v2.users.form.detail", "Chi tiết tài khoản")
      : t("v2.users.form.edit", "Sửa tài khoản");

  const drawerTabs = state.creating
    ? undefined
    : buildUserDrawerTabs(t, props.canUpdate);

  const isSecurityTab = !state.creating && state.activeTab === "security";
  const showHistory = !state.creating && state.activeTab === "history";

  const handleClose = () => {
    state.security.reset();
    props.onClose();
  };

  const actions = buildUserDrawerFooterActions({
    t,
    viewing: state.viewing,
    isSecurityTab,
    saving: state.saving,
    loading: state.loading,
    securityLoading: state.security.loading,
    canSubmitSecurity: state.security.canSubmit,
    onClose: handleClose,
    onCancelEdit: state.cancelEdit,
    onCancelSecurity: () => {
      state.security.reset();
      state.setMode("view");
    },
    onSubmitSecurity: state.security.submit,
    onSubmit: state.submit,
  });

  const actionGroups = state.viewing
    ? buildUserDrawerActionGroups({
        t,
        canUpdate: props.canUpdate,
        allowImpersonate: impersonate.allowImpersonate,
        onResetPassword: () => {
          state.setActiveTab("security");
          state.setMode("edit");
        },
        onImpersonate: () => impersonate.setConfirmOpen(true),
      })
    : undefined;

  return (
    <>
      <V2StandardDrawer
        id={`user-${props.recordId ?? "new"}`}
        open={props.open}
        onClose={handleClose}
        mode={state.creating ? "edit" : state.mode}
        onToggleEdit={
          state.viewing && props.canUpdate
            ? () => state.setMode("edit")
            : undefined
        }
        onCancelEdit={
          !state.creating && !state.viewing && !isSecurityTab
            ? state.cancelEdit
            : undefined
        }
        title={title}
        subtitle={state.form.email}
        titleExtra={
          !state.creating ? (
            <UserStatusBadge status={state.form.status} />
          ) : undefined
        }
        layout="1-column"
        tabs={drawerTabs}
        activeTabKey={state.activeTab}
        onTabChange={state.setActiveTab}
        size="md"
        loading={state.loading}
        confirmOnClose={
          isSecurityTab ? state.security.isDirty : state.dirty && !state.viewing
        }
        actionGroups={actionGroups}
        actionDropdownTriggerLabel={t("v2.common.actions", "Thao tác")}
        actions={actions}
      >
        {showHistory ? (
          <V2DrawerHistoryTab
            items={state.historyItems}
            loading={state.historyLoading}
            title={t("v2.users.history.title", "Nhật ký thao tác tài khoản")}
            emptyMessage={
              state.historyError
                ? t("v2.users.history.loadError", "Không thể tải nhật ký")
                : t("v2.users.history.empty", "Chưa có nhật ký")
            }
          />
        ) : isSecurityTab ? (
          <UserSecuritySection
            state={state.security}
            viewing={state.viewing}
            t={t}
          />
        ) : (
          <UserFormSections
            form={state.form}
            viewing={state.viewing}
            creating={state.creating}
            emailEditable={state.emailEditable}
            emailError={state.emailError}
            passwordError={state.passwordError}
            employeeOptions={state.employeeOptions}
            employeeLoading={state.employeeLoading}
            employeeFallbackLabel={state.employeeFallbackLabel}
            t={t}
            setField={state.setField}
          />
        )}
      </V2StandardDrawer>
      <UserDrawerImpersonateModal
        open={impersonate.confirmOpen}
        email={state.form.email}
        loading={impersonate.impersonating}
        onConfirm={() => void impersonate.confirm()}
        onOpenChange={impersonate.setConfirmOpen}
        t={t}
      />
      <V2ConfirmModal
        open={state.discardOpen}
        onOpenChange={state.setDiscardOpen}
        title={t("v2.drawer.cancelEditConfirmTitle", "Xác nhận hủy chỉnh sửa")}
        message={t(
          "v2.drawer.cancelEditConfirmDesc",
          "Các thay đổi chưa lưu sẽ bị hủy khi quay lại chế độ xem. Bạn có muốn tiếp tục?",
        )}
        confirmLabel={t("v2.drawer.discardChanges", "Quay lại chế độ xem")}
        cancelLabel={t("v2.drawer.continueEdit", "Tiếp tục chỉnh sửa")}
        variant="danger"
        onConfirm={state.confirmDiscard}
        onCancel={() => state.setDiscardOpen(false)}
      />
    </>
  );
}
