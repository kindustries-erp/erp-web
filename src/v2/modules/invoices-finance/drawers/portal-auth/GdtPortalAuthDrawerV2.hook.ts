import "../../locales/invoicesSync.locale";
import { useEffect, useMemo, useState } from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useInvoiceSyncMutations } from "../../api/mutations/useInvoiceSyncMutations";
import {
  useInvoicePortalCaptchaQuery,
  useInvoicePortalConfigQuery,
} from "../../api/queries/useInvoicePortalQueries";
import { buildPortalCaptchaView } from "./portalCaptcha.helper";

type FieldKey = "username" | "password" | "captcha";

/**
 * Form đăng nhập Cổng Thuế. Cấu hình và captcha là query (mở drawer lấy captcha mới),
 * đăng nhập là mutation; sai mật khẩu/captcha thì tự lấy captcha mới.
 */
export function useGdtPortalAuthDrawerV2(open: boolean, onDone: () => void) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const config = useInvoicePortalConfigQuery(open);
  const captcha = useInvoicePortalCaptchaQuery(open);
  const { login } = useInvoiceSyncMutations();

  const [usernameDraft, setUsername] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [captchaDraft, setCaptcha] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});

  useEffect(() => {
    if (!open) return;
    setUsername(null);
    setPassword("");
    setCaptcha(null);
    setErrors({});
  }, [open]);

  const view = useMemo(
    () => buildPortalCaptchaView(captcha.data),
    [captcha.data],
  );
  const hasSavedPassword = config.data?.hasPassword ?? false;
  const username = usernameDraft ?? config.data?.username ?? "";
  const captchaValue = captchaDraft ?? view?.autoText ?? "";

  const reloadCaptcha = () => {
    setCaptcha(null);
    void captcha.refetch();
  };

  const submit = () => {
    const required = t("v2.invoicesSync.auth.required", "Bắt buộc nhập");
    const next: Partial<Record<FieldKey, string>> = {};
    if (!username.trim()) next.username = required;
    if (!password && !hasSavedPassword) next.password = required;
    if (!captchaValue.trim()) next.captcha = required;
    else if (!view) {
      next.captcha = t(
        "v2.invoicesSync.auth.captchaMissing",
        "Chưa có mã Captcha, bấm tải lại",
      );
    }
    setErrors(next);
    if (Object.keys(next).length > 0 || !view) return;

    login.mutate(
      {
        username: username.trim(),
        password: password || undefined,
        cvalue: captchaValue.trim().toUpperCase(),
        ckey: view.key,
      },
      {
        onSuccess: (res) => {
          if (!res.success) {
            showToast({ title: res.message, variant: "destructive" });
            reloadCaptcha();
            return;
          }
          showToast({
            title:
              res.message ||
              t(
                "v2.invoicesSync.auth.success",
                "Đăng nhập Cổng Thuế thành công",
              ),
            variant: "success",
          });
          onDone();
        },
        onError: (error) => {
          showToast({
            title: extractV2ApiError(
              error,
              t(
                "v2.invoicesSync.auth.failed",
                "Đăng nhập thất bại, kiểm tra lại mật khẩu hoặc mã Captcha",
              ),
            ),
            variant: "destructive",
          });
          reloadCaptcha();
        },
      },
    );
  };

  return {
    hasToken: config.data?.hasToken ?? false,
    hasSavedPassword,
    username,
    setUsername,
    password,
    setPassword,
    showPassword,
    toggleShowPassword: () => setShowPassword((v) => !v),
    captchaImg: view?.img ?? null,
    captchaValue,
    setCaptcha,
    captchaLoading: captcha.isFetching,
    reloadCaptcha,
    errors,
    submitting: login.isPending,
    submit,
  };
}
