import * as React from "react";
import { AlertCircle } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { V2AuthBrandBadge } from "../../atoms/v2-auth-brand-badge/V2AuthBrandBadge";
import { V2AuthInputFields } from "../../molecules/v2-auth-input-fields/V2AuthInputFields";
import { V2DevQuickFill } from "../../molecules/v2-dev-quick-fill/V2DevQuickFill";
import { V2Button, V2Text } from "@/v2/shared/components";
import { useV2LoginForm } from "../../../domain/hooks/useV2LoginForm";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";

export interface V2LoginCardProps {
  className?: string;
  onSuccess?: () => void;
}

export const V2LoginCard: React.FC<V2LoginCardProps> = ({
  className = "",
  onSuccess,
}) => {
  const { t } = useV2Translation();
  const prefersReducedMotion = useReducedMotion();
  const {
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    toggleShowPassword,
    errors,
    loading,
    handleSubmit,
    handleDevQuickFill,
  } = useV2LoginForm();

  const onSubmit = async (e: React.FormEvent) => {
    const ok = await handleSubmit(e);
    if (ok && onSuccess) onSuccess();
  };

  const hasGeneralError = Boolean(errors.general);

  return (
    <motion.div
      data-testid="v2-login-card"
      animate={
        prefersReducedMotion
          ? undefined
          : hasGeneralError
            ? { x: [0, -6, 6, -4, 4, 0], scale: 1 }
            : { scale: loading ? 0.992 : 1 }
      }
      transition={
        hasGeneralError
          ? { duration: 0.32, ease: "easeOut" }
          : { duration: 0.2, ease: "easeOut" }
      }
      className={cn(
        "relative w-full max-w-[420px] overflow-hidden rounded-2xl border border-border bg-surface p-8",
        "shadow-[var(--card-shadow)] dark:[box-shadow:var(--card-shadow),var(--card-highlight)]",
        className,
      )}
    >
      {/* Dải sáng xác thực chạy dọc mép trên card + shimmer nhẹ trong lúc loading */}
      <AnimatePresence>
        {loading && (
          <motion.div
            data-testid="v2-login-auth-beam"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="h-[3px] w-full bg-primary/15">
              <motion.div
                className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_12px_var(--primary)]"
                initial={{ x: "-100%" }}
                animate={prefersReducedMotion ? { x: "50%" } : { x: "250%" }}
                transition={
                  prefersReducedMotion
                    ? undefined
                    : { repeat: Infinity, duration: 1.0, ease: "easeInOut" }
                }
              />
            </div>
            {!prefersReducedMotion && (
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-foreground/[0.04] to-transparent"
                initial={{ x: "-100%" }}
                animate={{ x: "100%" }}
                transition={{
                  repeat: Infinity,
                  duration: 1.1,
                  ease: "easeInOut",
                }}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Brand header */}
      <div className="mb-6 flex flex-col items-center text-center">
        <V2AuthBrandBadge size="md" className="mb-3.5" />
        <V2Text as="h1" variant="h3" weight="bold" className="text-foreground">
          {t("v2.auth.title")}
        </V2Text>
        <V2Text variant="body-sm" color="muted" className="mt-1">
          {t("v2.auth.subtitle")}
        </V2Text>
      </div>

      {/* General error alert */}
      <AnimatePresence>
        {errors.general && (
          <motion.div
            role="alert"
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
            }
            animate={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
            }
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="mb-4 flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-xs font-medium text-destructive"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <V2Text
              as="span"
              variant="caption"
              weight="medium"
              className="text-destructive"
            >
              {errors.general}
            </V2Text>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Login form */}
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <V2AuthInputFields
          email={email}
          onEmailChange={setEmail}
          password={password}
          onPasswordChange={setPassword}
          showPassword={showPassword}
          onToggleShowPassword={toggleShowPassword}
          errors={errors}
          disabled={loading}
        />

        <V2Button
          type="submit"
          variant="default"
          fullWidth
          isLoading={loading}
          loadingText={t("v2.auth.submitting")}
          className="h-10 text-sm font-semibold"
        >
          {t("v2.auth.submitButton")}
        </V2Button>

        <V2DevQuickFill onQuickFill={handleDevQuickFill} disabled={loading} />
      </form>
    </motion.div>
  );
};

V2LoginCard.displayName = "V2LoginCard";
