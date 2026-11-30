import { useState, useCallback } from "react";
import { isAxiosError } from "axios";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { changeV2Password } from "@/v2/modules/auth/api/v2AuthApi";

export type ChangePasswordErrorKey =
  | "oldPasswordRequired"
  | "tooShort"
  | "tooLong"
  | "mismatch"
  | "fail";

export interface UseV2ChangePasswordReturn {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
  loading: boolean;
  errorKey: ChangePasswordErrorKey | null;
  errorMessage: string | null;
  success: boolean;
  isDirty: boolean;
  canSubmit: boolean;
  setOldPassword: (val: string) => void;
  setNewPassword: (val: string) => void;
  setConfirmPassword: (val: string) => void;
  reset: () => void;
  handleSubmit: () => Promise<boolean>;
  handleLogoutNow: () => Promise<void>;
}

function extractApiError(err: unknown): string | null {
  if (isAxiosError(err)) {
    const msg = err.response?.data?.message;
    if (typeof msg === "string" && msg.trim()) return msg;
    if (Array.isArray(msg) && typeof msg[0] === "string") return msg[0];
  }
  return null;
}

/** Hook quản lý form đổi mật khẩu V2 trong tab Bảo mật của V2UserProfileDrawer. */
export function useV2ChangePassword(
  onClose: () => void,
): UseV2ChangePasswordReturn {
  const logoutAction = useAuthStore((s) => s.logoutAction);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorKey, setErrorKey] = useState<ChangePasswordErrorKey | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const reset = useCallback(() => {
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setErrorKey(null);
    setErrorMessage(null);
    setSuccess(false);
  }, []);

  const handleSubmit = useCallback(async (): Promise<boolean> => {
    setErrorKey(null);
    setErrorMessage(null);

    if (!oldPassword.trim()) {
      setErrorKey("oldPasswordRequired");
      return false;
    }
    if (newPassword.length < 8) {
      setErrorKey("tooShort");
      return false;
    }
    if (newPassword.length > 72) {
      setErrorKey("tooLong");
      return false;
    }
    if (newPassword !== confirmPassword) {
      setErrorKey("mismatch");
      return false;
    }

    setLoading(true);
    try {
      await changeV2Password({ oldPassword, newPassword });
      setSuccess(true);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      return true;
    } catch (err) {
      const apiMsg = extractApiError(err);
      if (apiMsg) {
        setErrorMessage(apiMsg);
      } else {
        setErrorKey("fail");
      }
      return false;
    } finally {
      setLoading(false);
    }
  }, [oldPassword, newPassword, confirmPassword]);

  const handleLogoutNow = useCallback(async () => {
    await logoutAction();
    reset();
    onClose();
  }, [logoutAction, reset, onClose]);

  const isDirty = Boolean(oldPassword || newPassword || confirmPassword);
  const canSubmit = Boolean(
    !loading && oldPassword && newPassword && confirmPassword,
  );

  return {
    oldPassword,
    newPassword,
    confirmPassword,
    loading,
    errorKey,
    errorMessage,
    success,
    isDirty,
    canSubmit,
    setOldPassword,
    setNewPassword,
    setConfirmPassword,
    reset,
    handleSubmit,
    handleLogoutNow,
  };
}
