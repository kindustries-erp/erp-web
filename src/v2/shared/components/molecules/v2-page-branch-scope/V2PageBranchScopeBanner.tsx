import * as React from "react";
import { Building2 } from "lucide-react";
import { V2Button, V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { V2PageBranchScopeBannerProps } from "./V2PageBranchScope.type";

/** Dải báo trang đang khóa một chi nhánh, kèm nút về toàn công ty hoặc nút đổi chi nhánh. */
export const V2PageBranchScopeBanner: React.FC<
  V2PageBranchScopeBannerProps
> = ({ label, onClear, options = [], activeId, onSelect, className }) => {
  const { t } = useV2Translation();
  return (
    <div
      role="status"
      data-testid="v2-page-branch-scope"
      className={cn(
        "flex shrink-0 items-center gap-2 border-b border-border bg-muted/40 px-4 py-1.5",
        className,
      )}
    >
      <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" />
      <V2Text variant="body-sm" weight="medium" truncate className="min-w-0">
        {label
          ? t("v2.branchScope.viewing", { branch: label })
          : t("v2.branchScope.viewingOwn")}
      </V2Text>
      {options.length > 1 && onSelect ? (
        <div
          role="group"
          aria-label={t("v2.branchScope.switch")}
          data-testid="v2-page-branch-scope-switch"
          className="ml-auto flex shrink-0 items-center gap-1"
        >
          {options.map((option) => (
            <V2Button
              key={option.id}
              type="button"
              size="xs"
              variant={option.id === activeId ? "secondary" : "ghost"}
              aria-pressed={option.id === activeId}
              onClick={() => onSelect(option.id)}
            >
              {option.label}
            </V2Button>
          ))}
        </div>
      ) : null}
      {onClear ? (
        <V2Button
          type="button"
          variant="ghost"
          size="xs"
          className="ml-auto shrink-0"
          data-testid="v2-page-branch-scope-clear"
          onClick={onClear}
        >
          {t("v2.branchScope.clear")}
        </V2Button>
      ) : null}
    </div>
  );
};
