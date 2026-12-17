import * as React from "react";
import { History, KeyRound, Lock, LogIn, UserSquare2 } from "lucide-react";
import {
  selectCanImpersonate,
  useAuthStore,
} from "@/modules/auth/domain/authStore";
import { V2ConfirmModal } from "@/v2/shared/components";
import type {
  V2DropdownGroup,
  V2DropdownItem,
} from "@/v2/shared/components/molecules/v2-dropdown";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { canImpersonateUser } from "../domain/rules/userRules";

type Translate = (key: string, fallback?: string) => string;

interface BuildUserDrawerActionsOptions {
  t: Translate;
  canUpdate: boolean;
  allowImpersonate: boolean;
  onResetPassword: () => void;
  onImpersonate: () => void;
}

export function buildUserDrawerActionGroups({
  t,
  canUpdate,
  allowImpersonate,
  onResetPassword,
  onImpersonate,
}: BuildUserDrawerActionsOptions): V2DropdownGroup[] | undefined {
  const items: V2DropdownItem[] = [];
  if (allowImpersonate) {
    items.push({
      label: t("v2.users.actions.impersonate", "Đăng nhập dưới quyền"),
      icon: <LogIn className="h-3.5 w-3.5" />,
      onClick: onImpersonate,
    });
  }
  if (canUpdate) {
    items.push({
      label: t("v2.users.actions.resetPassword", "Đặt lại mật khẩu"),
      icon: <KeyRound className="h-3.5 w-3.5" />,
      onClick: onResetPassword,
    });
  }
  if (items.length === 0) return undefined;
  return [
    {
      groupLabel: t("v2.users.actionGroups.actions", "THAO TÁC"),
      items,
    },
  ];
}

export function useUserDrawerImpersonate(
  userId: string | null,
  email: string,
  status: string,
  t: Translate,
) {
  const canImpersonate = useAuthStore(selectCanImpersonate);
  const impersonateAction = useAuthStore((s) => s.impersonateAction);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [impersonating, setImpersonating] = React.useState(false);

  const allowImpersonate =
    Boolean(userId) && canImpersonateUser(canImpersonate, { email, status });

  const confirm = React.useCallback(async () => {
    if (!userId || !allowImpersonate) return;
    setImpersonating(true);
    try {
      await impersonateAction(userId);
      setConfirmOpen(false);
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
  }, [allowImpersonate, impersonateAction, t, userId]);

  return {
    allowImpersonate,
    confirmOpen,
    setConfirmOpen,
    impersonating,
    confirm,
  };
}

export function buildUserDrawerTabs(t: Translate, canUpdate: boolean) {
  return [
    {
      key: "info",
      label: t("v2.users.form.detail", "Chi tiết tài khoản"),
      icon: UserSquare2,
      hideRightPanel: true,
    },
    ...(canUpdate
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
}

export function buildUserDrawerFooterActions({
  t,
  viewing,
  isSecurityTab,
  saving,
  loading,
  securityLoading,
  canSubmitSecurity,
  onClose,
  onCancelEdit,
  onCancelSecurity,
  onSubmitSecurity,
  onSubmit,
}: {
  t: Translate;
  viewing: boolean;
  isSecurityTab: boolean;
  saving: boolean;
  loading: boolean;
  securityLoading: boolean;
  canSubmitSecurity: boolean;
  onClose: () => void;
  onCancelEdit: () => void;
  onCancelSecurity: () => void;
  onSubmitSecurity: () => void;
  onSubmit: () => void;
}) {
  if (viewing) {
    return [
      {
        label: t("v2.common.close", "Đóng"),
        onClick: onClose,
        variant: "outline" as const,
      },
    ];
  }
  if (isSecurityTab) {
    return [
      {
        label: t("v2.common.cancel", "Hủy"),
        onClick: onCancelSecurity,
        variant: "outline" as const,
        disabled: securityLoading,
      },
      {
        label: t("v2.users.reset.confirm", "Đặt lại mật khẩu"),
        onClick: onSubmitSecurity,
        primary: true,
        loading: securityLoading,
        disabled: !canSubmitSecurity,
      },
    ];
  }
  return [
    {
      label: t("v2.common.cancel", "Hủy"),
      onClick: onCancelEdit,
      variant: "outline" as const,
      disabled: saving,
    },
    {
      label: t("v2.common.save", "Lưu"),
      onClick: onSubmit,
      primary: true,
      loading: saving,
      disabled: saving || loading,
    },
  ];
}

export function UserDrawerImpersonateModal({
  open,
  email,
  loading,
  onConfirm,
  onOpenChange,
  t,
}: {
  open: boolean;
  email: string;
  loading: boolean;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
  t: Translate;
}) {
  return (
    <V2ConfirmModal
      open={open}
      title={t(
        "v2.users.impersonate.title",
        "Đăng nhập dưới quyền tài khoản này?",
      )}
      message={`${t(
        "v2.users.impersonate.message",
        "Bạn sẽ truy cập hệ thống với các quyền của",
      )} ${email}`}
      confirmLabel={t("v2.users.impersonate.confirm", "Đăng nhập")}
      cancelLabel={t("v2.common.cancel", "Hủy")}
      variant="primary"
      isLoading={loading}
      onConfirm={onConfirm}
      onCancel={() => onOpenChange(false)}
      onOpenChange={onOpenChange}
    />
  );
}
