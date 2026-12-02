import { V2StandardDrawer } from "@/v2/shared/components";
import {
  History,
  Lock,
  UserSquare2,
} from "@/v2/shared/components/atoms/v2-icon/icons";
import { V2DrawerHistoryTab } from "@/v2/shared/components/molecules/v2-drawer-history-tab";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { UserStatusBadge } from "../components/molecules/user-status-badge";
import { UserFormSections } from "../components/organisms/user-form";
import { UserSecuritySection } from "../components/organisms/user-security";
import type { UserDrawerProps } from "./UserDrawer.type";
import { useUserDrawer } from "./UserDrawer.hook";

export function UserDrawer(props: UserDrawerProps) {
  const { t } = useV2Translation();
  const state = useUserDrawer(props);

  const title = state.creating
    ? t("v2.users.form.create", "Tạo tài khoản")
    : state.viewing
      ? t("v2.users.form.detail", "Chi tiết tài khoản")
      : t("v2.users.form.edit", "Sửa tài khoản");

  const drawerTabs = state.creating
    ? undefined
    : [
        {
          key: "info",
          label: t("v2.users.form.detail", "Chi tiết tài khoản"),
          icon: UserSquare2,
          hideRightPanel: true,
        },
        ...(props.canUpdate
          ? [
              {
                key: "security",
                label: t("v2.users.reset.tab", "Bảo mật"),
                icon: Lock,
                hideRightPanel: true,
              },
            ]
          : []),
        {
          key: "history",
          label: t("v2.users.history.tab", "Lịch sử"),
          icon: History,
          hideRightPanel: true,
        },
      ];

  const isSecurityTab = !state.creating && state.activeTab === "security";
  const showHistory = !state.creating && state.activeTab === "history";

  const handleClose = () => {
    state.security.reset();
    props.onClose();
  };

  const handleCancelSecurity = () => {
    state.security.reset();
    state.setMode("view");
  };

  const actions = state.viewing
    ? [
        {
          label: t("v2.common.close", "Đóng"),
          onClick: handleClose,
          variant: "outline" as const,
        },
      ]
    : isSecurityTab
      ? [
          {
            label: t("v2.common.cancel", "Hủy"),
            onClick: handleCancelSecurity,
            variant: "outline" as const,
            disabled: state.security.loading,
          },
          {
            label: t("v2.users.reset.confirm", "Đặt lại mật khẩu"),
            onClick: state.security.submit,
            primary: true,
            loading: state.security.loading,
            disabled: !state.security.canSubmit,
          },
        ]
      : [
          {
            label: t("v2.common.cancel", "Hủy"),
            onClick: handleClose,
            variant: "outline" as const,
            disabled: state.saving,
          },
          {
            label: t("v2.common.save", "Lưu"),
            onClick: state.submit,
            primary: true,
            loading: state.saving,
            disabled: state.saving || state.loading,
          },
        ];

  return (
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
  );
}
