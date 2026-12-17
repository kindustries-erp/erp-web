import * as React from "react";
import {
  DrawerField,
  DrawerSection,
  V2Button,
  V2DrawerRowList,
  V2Icon,
  V2Input,
  V2Text,
} from "@/v2/shared/components";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  RefreshCw,
} from "@/v2/shared/components/atoms/v2-icon/icons";
import { cn } from "@/v2/shared/utils/cn";
import type { UserSecurityTabState } from "../../../hooks/useUserSecurityTab";
import { UserPasswordStrengthBar } from "./UserPasswordStrengthBar";

export interface UserSecuritySectionProps {
  state: UserSecurityTabState;
  viewing: boolean;
  t: (key: string, fallback?: string) => string;
}

/** Giao diện tab Bảo mật trong UserDrawer (chỉ đọc ở view mode, chỉnh sửa khi bật edit mode) */
export function UserSecuritySection({
  state,
  viewing,
  t,
}: UserSecuritySectionProps) {
  const [showNew, setShowNew] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);

  if (viewing) {
    return (
      <DrawerSection
        title={t("v2.users.reset.sectionTitle", "Đặt lại mật khẩu")}
      >
        <V2DrawerRowList
          rows={[
            {
              key: "password",
              label: t("v2.users.form.password", "Mật khẩu"),
              value: "••••••••",
            },
          ]}
        />
        <V2Text
          variant="caption"
          className="text-xs text-muted-foreground block mt-2"
        >
          {t(
            "v2.users.reset.viewHint",
            "Bấm Chỉnh sửa để đặt lại mật khẩu mới cho tài khoản này.",
          )}
        </V2Text>
      </DrawerSection>
    );
  }

  const isMismatch =
    Boolean(state.confirmPassword) &&
    state.newPassword !== state.confirmPassword;
  const isMatched =
    Boolean(state.confirmPassword) &&
    state.newPassword === state.confirmPassword &&
    state.newPassword.length >= 8;

  return (
    <DrawerSection title={t("v2.users.reset.sectionTitle", "Đặt lại mật khẩu")}>
      <DrawerField
        label={t("v2.users.reset.newPassword", "Mật khẩu mới")}
        required
      >
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <V2Input
              type={showNew ? "text" : "password"}
              autoComplete="new-password"
              value={state.newPassword}
              placeholder={t(
                "v2.users.reset.placeholder",
                "Nhập hoặc tạo mật khẩu mới (8–72 ký tự)",
              )}
              onChange={(e) => state.setNewPassword(e.target.value)}
              className="h-9 pr-9 text-base md:text-xs"
            />
            <V2Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={
                showNew
                  ? t("v2.users.reset.hidePassword", "Ẩn mật khẩu")
                  : t("v2.users.reset.showPassword", "Hiện mật khẩu")
              }
              onClick={() => setShowNew((prev) => !prev)}
              className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <V2Icon icon={showNew ? EyeOff : Eye} size={14} />
            </V2Button>
          </div>
          <V2Button
            type="button"
            variant="outline"
            size="default"
            leftIcon={<V2Icon icon={RefreshCw} size={14} />}
            onClick={() => {
              state.generate();
              setShowNew(true);
            }}
          >
            {t("v2.users.reset.generate", "Tạo ngẫu nhiên")}
          </V2Button>
          <V2Button
            type="button"
            variant="outline"
            size="icon"
            disabled={!state.newPassword}
            aria-label={t("v2.users.reset.copy", "Sao chép")}
            onClick={() => void state.copy()}
          >
            <V2Icon icon={state.copied ? Check : Copy} size={14} />
          </V2Button>
        </div>

        <UserPasswordStrengthBar password={state.newPassword} t={t} />
      </DrawerField>

      <DrawerField
        label={t("v2.users.reset.confirmPassword", "Xác nhận mật khẩu")}
        required
      >
        <div className="relative">
          <V2Input
            type={showConfirm ? "text" : "password"}
            autoComplete="new-password"
            value={state.confirmPassword}
            placeholder={t(
              "v2.users.reset.confirmPlaceholder",
              "Nhập lại mật khẩu mới",
            )}
            onChange={(e) => state.setConfirmPassword(e.target.value)}
            className={cn(
              "h-9 pr-9 text-base md:text-xs",
              isMismatch && "border-destructive focus-visible:ring-destructive",
            )}
          />
          <V2Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={
              showConfirm
                ? t("v2.users.reset.hidePassword", "Ẩn mật khẩu")
                : t("v2.users.reset.showPassword", "Hiện mật khẩu")
            }
            onClick={() => setShowConfirm((prev) => !prev)}
            className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <V2Icon icon={showConfirm ? EyeOff : Eye} size={14} />
          </V2Button>
        </div>
        {isMismatch && (
          <V2Text
            variant="caption"
            className="text-[11px] text-destructive mt-1 block"
          >
            {t("v2.users.reset.mismatch", "Mật khẩu xác nhận không khớp")}
          </V2Text>
        )}
        {isMatched && (
          <V2Text
            variant="caption"
            className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 block"
          >
            {t("v2.users.reset.matched", "Mật khẩu khớp")}
          </V2Text>
        )}
      </DrawerField>

      <V2Text variant="caption" className="text-xs text-muted-foreground block">
        {t(
          "v2.users.reset.hint",
          "Từ 8 đến 72 ký tự. Các phiên đăng nhập hiện có sẽ bị thu hồi.",
        )}
      </V2Text>
    </DrawerSection>
  );
}
