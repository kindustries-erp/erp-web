import * as React from "react";
import { ShieldX } from "lucide-react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { V2ForbiddenStateProps } from "./V2ForbiddenState.type";

/**
 * V2ForbiddenState — Trạng thái 403 chuẩn V2 (No Blue, V2 Atoms, i18n VI/EN).
 * Dùng chung cho cả cổng quyền trang module, PermissionGuard và AdminRouteGuard.
 */
export const V2ForbiddenState: React.FC<V2ForbiddenStateProps> = ({
  code,
  title,
  description,
  actionLabel,
  onGoHome,
  testId = "v2-forbidden-state",
  className,
  icon,
}) => {
  const { t } = useV2Translation();

  const resolvedCode = code ?? t("v2.guard.forbiddenCode", "403");
  const resolvedTitle =
    title ?? t("v2.guard.forbidden", "Bạn không có quyền truy cập trang này");
  const resolvedDescription =
    description ??
    t("v2.guard.forbiddenHint", "Liên hệ quản trị viên để được cấp quyền.");
  const resolvedActionLabel =
    actionLabel ?? t("v2.guard.backHome", "Về trang chủ");

  return (
    <V2Stack
      role="alert"
      data-testid={testId}
      gap="md"
      className={cn(
        "mx-auto flex min-h-[320px] h-full w-full max-w-md items-center justify-center px-4 py-12 text-center",
        className,
      )}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        {icon ?? <ShieldX aria-hidden size={28} />}
      </div>

      <V2Badge
        variant="destructive"
        className="font-mono text-xs tracking-wider"
      >
        {resolvedCode}
      </V2Badge>

      <V2Stack gap="xs" className="items-center">
        <V2Text as="h2" variant="h3" weight="bold">
          {resolvedTitle}
        </V2Text>
        <V2Text variant="body-sm" color="muted" className="max-w-sm">
          {resolvedDescription}
        </V2Text>
      </V2Stack>

      {onGoHome && (
        <V2Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onGoHome}
          className="mt-2 min-h-[44px] sm:min-h-0"
        >
          {resolvedActionLabel}
        </V2Button>
      )}
    </V2Stack>
  );
};

V2ForbiddenState.displayName = "V2ForbiddenState";
