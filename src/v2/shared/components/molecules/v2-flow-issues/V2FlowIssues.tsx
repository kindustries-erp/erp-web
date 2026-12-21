import * as React from "react";
import { AlertCircle, AlertTriangle } from "lucide-react";
import type { FlowIssue } from "@/v2/shared/api/flowResult";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { V2FlowIssuesProps } from "./V2FlowIssues.type";

const GROUPS = [
  {
    severity: "error",
    role: "alert",
    Icon: AlertCircle,
    box: "border-destructive/30 bg-destructive/10",
    text: "text-destructive",
  },
  {
    severity: "warning",
    role: "status",
    Icon: AlertTriangle,
    box: "border-warning bg-warning-bg",
    text: "text-warning",
  },
] as const;

/** Danh sách lỗi và cảnh báo của một lệnh flow: lỗi đứng trước, mỗi nhóm một khung. Rỗng thì không hiện gì. */
export const V2FlowIssues: React.FC<V2FlowIssuesProps> = ({
  issues,
  className,
}) => {
  const { t } = useV2Translation();
  if (issues.length === 0) return null;

  /** Số dòng và mã chứng từ đứng trước câu lỗi; bỏ mã nếu câu lỗi đã nhắc tới. */
  const prefixOf = ({ rowNumber, ref, message }: FlowIssue): string =>
    [
      rowNumber === null
        ? null
        : t("v2.flowResult.issues.row", { row: rowNumber }),
      ref?.code && !message.includes(ref.code) ? ref.code : null,
    ]
      .filter(Boolean)
      .join(" · ");

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {GROUPS.map(({ severity, role, Icon, box, text }) => {
        const items = issues.filter((issue) => issue.severity === severity);
        if (items.length === 0) return null;
        return (
          <div
            key={severity}
            role={role}
            className={cn(
              "flex items-start gap-2.5 rounded-xl border p-3",
              box,
            )}
          >
            <Icon className={cn("h-4 w-4 shrink-0", text)} aria-hidden />
            <div className="min-w-0 flex-1">
              <V2Text variant="body-sm" className={cn("font-semibold", text)}>
                {t(`v2.flowResult.issues.${severity}`, { count: items.length })}
              </V2Text>
              <ul className="mt-1 max-h-48 space-y-1 overflow-y-auto">
                {items.map((issue, index) => {
                  const prefix = prefixOf(issue);
                  return (
                    <li key={`${issue.code}-${index}`}>
                      <V2Text variant="body-sm" className="break-words">
                        {prefix && (
                          <V2Text
                            as="span"
                            variant="body-sm"
                            className="font-medium"
                          >
                            {`${prefix}: `}
                          </V2Text>
                        )}
                        {issue.message}
                      </V2Text>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        );
      })}
    </div>
  );
};
V2FlowIssues.displayName = "V2FlowIssues";
