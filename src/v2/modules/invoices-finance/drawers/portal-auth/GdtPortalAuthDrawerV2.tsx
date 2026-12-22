import * as React from "react";
import { Eye, EyeOff, KeyRound, RefreshCw } from "lucide-react";
import {
  DrawerField,
  V2AlertBanner,
  V2AlertBannerTone,
  V2Button,
  V2Image,
  V2Input,
  V2StandardDrawer,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useGdtPortalAuthDrawerV2 } from "./GdtPortalAuthDrawerV2.hook";

export interface GdtPortalAuthDrawerV2Props {
  open: boolean;
  onClose: () => void;
}

/** Đăng nhập Cổng Thuế (tài khoản, mật khẩu, captcha) để lưu phiên dùng cho đồng bộ */
export const GdtPortalAuthDrawerV2: React.FC<GdtPortalAuthDrawerV2Props> = ({
  open,
  onClose,
}) => {
  const { t } = useV2Translation();
  const f = useGdtPortalAuthDrawerV2(open, onClose);
  const k = "v2.invoicesSync.auth";

  return (
    <V2StandardDrawer
      open={open}
      mode="edit"
      onClose={onClose}
      title={t(`${k}.title`, "Đăng nhập Cổng Hóa đơn điện tử")}
      icon={<KeyRound className="h-5 w-5" />}
      layout="1-column"
      size="sm"
      actions={[
        {
          label: t(`${k}.cancel`, "Hủy"),
          variant: "outline",
          onClick: onClose,
        },
        {
          label: f.submitting
            ? t(`${k}.submitting`, "Đang đăng nhập...")
            : t(`${k}.submit`, "Đăng nhập & Lưu"),
          variant: "primary",
          loading: f.submitting,
          disabled: f.submitting || f.captchaLoading,
          onClick: f.submit,
        },
      ]}
      leftPanel={
        <div className="flex flex-col gap-4">
          {f.hasToken ? (
            <V2Text variant="body-sm" color="muted">
              {t(
                `${k}.hasToken`,
                "Đã có phiên Cổng Thuế, đăng nhập lại để làm mới",
              )}
            </V2Text>
          ) : (
            <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
              {t(`${k}.noToken`, "Chưa có phiên Cổng Thuế")}
            </V2AlertBanner>
          )}
          <DrawerField
            label={t(`${k}.username`, "Mã số thuế / Tài khoản")}
            required
            error={f.errors.username}
          >
            <V2Input
              value={f.username}
              onChange={(e) => f.setUsername(e.target.value)}
              placeholder={t(`${k}.usernamePlaceholder`, "Ví dụ: 0318334886")}
              disabled={f.submitting}
              error={Boolean(f.errors.username)}
            />
          </DrawerField>
          <DrawerField
            label={t(`${k}.password`, "Mật khẩu")}
            required={!f.hasSavedPassword}
            error={f.errors.password}
            helperText={
              f.hasSavedPassword
                ? t(
                    `${k}.passwordSaved`,
                    "Đã lưu mật khẩu, bỏ trống để dùng mật khẩu đã lưu",
                  )
                : undefined
            }
          >
            <div className="flex items-center gap-2">
              <V2Input
                type={f.showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={f.password}
                onChange={(e) => f.setPassword(e.target.value)}
                disabled={f.submitting}
                error={Boolean(f.errors.password)}
                containerClassName="flex-1"
              />
              <V2Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={
                  f.showPassword
                    ? t(`${k}.hidePassword`, "Ẩn mật khẩu")
                    : t(`${k}.showPassword`, "Hiện mật khẩu")
                }
                onClick={f.toggleShowPassword}
              >
                {f.showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </V2Button>
            </div>
          </DrawerField>
          <DrawerField
            label={t(`${k}.captcha`, "Mã Captcha")}
            required
            error={f.errors.captcha}
          >
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-32 shrink-0 items-center justify-center rounded-md border border-border bg-white">
                {f.captchaImg && (
                  <V2Image
                    src={f.captchaImg}
                    alt={t(`${k}.captchaAlt`, "Ảnh mã Captcha")}
                    className="h-full w-full object-contain"
                  />
                )}
              </div>
              <V2Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={t(`${k}.reloadCaptcha`, "Tải lại mã")}
                isLoading={f.captchaLoading}
                onClick={f.reloadCaptcha}
              >
                <RefreshCw className="h-4 w-4" />
              </V2Button>
              <V2Input
                value={f.captchaValue}
                onChange={(e) => f.setCaptcha(e.target.value)}
                disabled={f.submitting}
                error={Boolean(f.errors.captcha)}
                containerClassName="flex-1"
                inputClassName="uppercase tracking-widest"
              />
            </div>
          </DrawerField>
        </div>
      }
    />
  );
};
GdtPortalAuthDrawerV2.displayName = "GdtPortalAuthDrawerV2";
