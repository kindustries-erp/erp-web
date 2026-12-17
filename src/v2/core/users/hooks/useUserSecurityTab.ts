import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { useResetUserPasswordMutation } from "../api/mutations/useUserMutations";
import type { UserModuleConfig } from "../users.config.type";
import {
  generateRandomPassword,
  isValidUserPassword,
} from "../domain/rules/userRules";

export interface UseUserSecurityTabOptions {
  userId: string | null;
  config: UserModuleConfig;
  onSuccess?: () => void;
}

/** Quản lý state đặt lại mật khẩu trong tab Bảo mật của UserDrawer */
export function useUserSecurityTab({
  userId,
  config,
  onSuccess,
}: UseUserSecurityTabOptions) {
  const { t } = useV2Translation();
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [copied, setCopied] = React.useState(false);

  const reset = React.useCallback(() => {
    setNewPassword("");
    setConfirmPassword("");
    setCopied(false);
  }, []);

  const mutation = useResetUserPasswordMutation(
    t,
    () => {
      reset();
      onSuccess?.();
    },
    { api: config.api, keys: config.keys },
  );

  const generate = React.useCallback(() => {
    const generated = generateRandomPassword(12);
    setNewPassword(generated);
    setConfirmPassword(generated);
    setCopied(false);
  }, []);

  const copy = React.useCallback(async () => {
    if (!newPassword) return;
    try {
      await navigator.clipboard?.writeText(newPassword);
      setCopied(true);
      useV2ToastStore.getState().showToast({
        variant: "success",
        title: t("v2.users.reset.copied", "Đã sao chép mật khẩu"),
      });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  }, [newPassword, t]);

  const isDirty = Boolean(newPassword || confirmPassword);
  const canSubmit =
    Boolean(userId) &&
    isValidUserPassword(newPassword) &&
    newPassword === confirmPassword &&
    !mutation.isPending;

  const submit = React.useCallback(() => {
    if (!userId || !canSubmit) return;
    mutation.mutate({ id: userId, password: newPassword });
  }, [userId, canSubmit, mutation, newPassword]);

  return {
    newPassword,
    setNewPassword: (v: string) => {
      setNewPassword(v);
      setCopied(false);
    },
    confirmPassword,
    setConfirmPassword,
    copied,
    isDirty,
    canSubmit,
    loading: mutation.isPending,
    generate,
    copy,
    submit,
    reset,
  };
}

export type UserSecurityTabState = ReturnType<typeof useUserSecurityTab>;
