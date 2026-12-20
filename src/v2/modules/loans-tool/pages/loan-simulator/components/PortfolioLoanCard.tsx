import React from "react";
import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  V2Badge,
  V2Button,
  V2Icon,
  V2Input,
  V2Text,
} from "@/v2/shared/components";
import { Checkbox } from "@/v2/shared/ui";
import { formatVndHelper, PortfolioLoanItem } from "@/v2/core/loans";
import { LoanSimulatorSimpleCard } from "./LoanSimulatorSimpleCard";

export interface PortfolioLoanCardProps {
  loan: PortfolioLoanItem;
  index: number;
  totalLoans: number;
  expanded: boolean;
  onToggleExpand: (id: string) => void;
  onUpdate: (id: string, patch: Partial<PortfolioLoanItem>) => void;
  onRemove: (id: string) => void;
  onToggle: (id: string) => void;
}

export const PortfolioLoanCard: React.FC<PortfolioLoanCardProps> = ({
  loan,
  index,
  totalLoans,
  expanded,
  onToggleExpand,
  onUpdate,
  onRemove,
  onToggle,
}) => {
  const { t } = useV2Translation();

  return (
    <div
      className={`rounded-2xl border p-3.5 sm:p-4 transition-all duration-200 ${
        loan.enabled
          ? "border-border bg-card shadow-xs"
          : "border-border/60 bg-muted/20 opacity-60"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <Checkbox
            checked={loan.enabled}
            onCheckedChange={() => onToggle(loan.id)}
            aria-label={loan.name}
            className="h-5 w-5 rounded-md shrink-0"
          />
          <V2Badge variant="outline" className="text-xs font-medium shrink-0">
            #{index + 1}
          </V2Badge>
          {expanded ? (
            <div className="flex-1 min-w-0">
              <V2Input
                sizeVariant="sm"
                value={loan.name}
                onChange={(e) => onUpdate(loan.id, { name: e.target.value })}
                placeholder={t(
                  "v2.loans.form.loanNamePlaceholder",
                  "Tên khoản vay",
                )}
                className="h-8 font-semibold text-sm w-full"
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onToggleExpand(loan.id)}
              className="flex-1 min-w-0 text-left flex flex-wrap items-baseline gap-x-2 gap-y-0.5 cursor-pointer"
            >
              <V2Text
                as="span"
                variant="body-sm"
                weight="semibold"
                truncate
                className="text-foreground"
              >
                {loan.name}
              </V2Text>
              <V2Text
                as="span"
                variant="caption"
                color="muted"
                className="tabular-nums"
              >
                {formatVndHelper(loan.principalAmount)} ·{" "}
                {loan.annualInterestRate}% · {loan.tenorMonths}{" "}
                {t("v2.loans.columns.monthsSuffix", "tháng")}
              </V2Text>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <V2Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onToggleExpand(loan.id)}
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
            aria-label={expanded ? "Thu gọn" : "Mở rộng"}
          >
            <V2Icon icon={expanded ? ChevronUp : ChevronDown} size={16} />
          </V2Button>
          {totalLoans > 1 && (
            <V2Button
              variant="ghost"
              size="sm"
              onClick={() => onRemove(loan.id)}
              className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10"
              aria-label={t("v2.loans.action.deleteLoan", "Xóa khoản vay")}
              title={t("v2.loans.action.deleteLoan", "Xóa khoản vay")}
            >
              <V2Icon icon={Trash2} size={16} />
            </V2Button>
          )}
        </div>
      </div>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-border/60">
          <LoanSimulatorSimpleCard
            loan={loan}
            onUpdate={onUpdate}
            className="border-0 p-0 shadow-none bg-transparent rounded-none"
          />
        </div>
      )}
    </div>
  );
};
PortfolioLoanCard.displayName = "PortfolioLoanCard";
