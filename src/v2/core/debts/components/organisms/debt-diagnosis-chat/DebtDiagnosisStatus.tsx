import * as React from "react";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import { V2Text } from "@/v2/shared/components/atoms";
import { cn } from "@/v2/shared/utils/cn";
import type { DebtDiagnosisTone } from "../../../domain/rules/debtDiagnosis.rule";

const TONE = {
  ok: { icon: CheckCircle2, className: "text-up-fg" },
  warn: { icon: AlertTriangle, className: "text-warn-fg" },
  bad: { icon: XCircle, className: "text-down-fg" },
  info: { icon: Info, className: "text-muted-fg" },
} as const;

/** Một dòng kết luận có icon theo mức độ; `label` là tên bước kiểm đứng trước nội dung. */
export const DebtDiagnosisStatus: React.FC<{
  tone: DebtDiagnosisTone;
  label?: string;
  children: React.ReactNode;
  testId?: string;
}> = ({ tone, label, children, testId }) => {
  const { icon: Icon, className } = TONE[tone];
  return (
    <div
      className="flex items-start gap-2"
      data-testid={testId}
      data-tone={tone}
    >
      <Icon aria-hidden className={cn("mt-0.5 h-4 w-4 shrink-0", className)} />
      <V2Text as="span" className="min-w-0 text-sm">
        {label && (
          <V2Text as="span" className="font-semibold">
            {`${label}: `}
          </V2Text>
        )}
        {children}
      </V2Text>
    </div>
  );
};
DebtDiagnosisStatus.displayName = "DebtDiagnosisStatus";
