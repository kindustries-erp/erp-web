import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { AlertCircle, Check } from "@/v2/shared/components/atoms/v2-icon/icons";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { UseV2ChangePasswordReturn } from "../hooks/useV2ChangePassword";
import { PasswordInputField, PasswordStrengthBar } from "./PasswordInputField";

interface ProfileSecuritySectionProps {
  state: UseV2ChangePasswordReturn;
  onClose: () => void;
}

export function ProfileSecuritySection({
  state,
  onClose,
}: ProfileSecuritySectionProps) {
  const { t } = useV2Translation();
  const displayError =
    state.errorMessage ??
    (state.errorKey ? t(`v2.authProfile.password.${state.errorKey}`) : null);

  if (state.success) {
    return (
      <div className="flex flex-col items-center justify-center py-8 gap-4 text-center border border-border rounded-xl bg-card/60 p-6">
        <div className="w-12 h-12 rounded-full bg-emerald-500/15 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
          <Check className="w-6 h-6 stroke-[2.5]" />
        </div>
        <div className="space-y-1">
          <V2Text variant="section-title">
            {t("v2.authProfile.password.successTitle")}
          </V2Text>
          <V2Text variant="caption" className="block text-muted-foreground">
            {t("v2.authProfile.password.successDesc")}
          </V2Text>
          <V2Text
            variant="caption"
            className="block text-muted-foreground pt-1"
          >
            {t("v2.authProfile.password.successChoice")}
          </V2Text>
        </div>
        <div className="flex items-center gap-3 mt-2 w-full max-w-[300px]">
          <V2Button
            variant="secondary"
            className="flex-1 min-h-[44px] md:min-h-0"
            onClick={() => {
              state.reset();
              onClose();
            }}
          >
            {t("v2.authProfile.password.continueSession")}
          </V2Button>
          <V2Button
            variant="primary"
            className="flex-1 min-h-[44px] md:min-h-0"
            onClick={() => void state.handleLogoutNow()}
          >
            {t("v2.authProfile.password.logoutNow")}
          </V2Button>
        </div>
      </div>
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
    <DrawerSection title={t("v2.authProfile.password.sectionTitle")}>
      <DrawerField label={t("v2.authProfile.password.oldPassword")} required>
        <PasswordInputField
          value={state.oldPassword}
          onChange={state.setOldPassword}
          placeholder={t("v2.authProfile.password.oldPlaceholder")}
          autoComplete="current-password"
          hasError={state.errorKey === "oldPasswordRequired"}
        />
      </DrawerField>

      <DrawerField label={t("v2.authProfile.password.newPassword")} required>
        <PasswordInputField
          value={state.newPassword}
          onChange={state.setNewPassword}
          placeholder={t("v2.authProfile.password.newPlaceholder")}
          autoComplete="new-password"
          hasError={
            state.errorKey === "tooShort" || state.errorKey === "tooLong"
          }
        />
        <PasswordStrengthBar password={state.newPassword} />
      </DrawerField>

      <DrawerField
        label={t("v2.authProfile.password.confirmPassword")}
        required
      >
        <PasswordInputField
          value={state.confirmPassword}
          onChange={state.setConfirmPassword}
          placeholder={t("v2.authProfile.password.confirmPlaceholder")}
          autoComplete="new-password"
          hasError={isMismatch || state.errorKey === "mismatch"}
        />
        {isMismatch && (
          <V2Text
            variant="caption"
            className="text-[11px] text-destructive mt-1 block"
          >
            {t("v2.authProfile.password.mismatch")}
          </V2Text>
        )}
        {isMatched && (
          <V2Text
            variant="caption"
            className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 block"
          >
            {t("v2.authProfile.password.matchInline")}
          </V2Text>
        )}
      </DrawerField>

      {displayError && (
        <div className="flex items-center gap-2 text-xs text-destructive bg-destructive/10 border border-destructive/30 rounded-lg px-3 py-2 mt-1">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <V2Text variant="caption" className="text-destructive">
            {displayError}
          </V2Text>
        </div>
      )}
    </DrawerSection>
  );
}
