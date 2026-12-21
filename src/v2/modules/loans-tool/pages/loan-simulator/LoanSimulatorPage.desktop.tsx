import React from "react";
import { Plus, RotateCcw } from "lucide-react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2Button, V2Icon, V2Text } from "@/v2/shared/components";
import {
  LoanInstantSummary,
  LoanCashflowChart,
  PortfolioScheduleTable,
} from "@/v2/core/loans";
import type { LoanSimulatorPageProps } from "./LoanSimulatorPage.type";
import { useLoanSimulatorPage } from "./LoanSimulatorPage.hook";
import { LoanSimulatorSimpleCard } from "./components/LoanSimulatorSimpleCard";
import { PortfolioLoanList } from "./components/PortfolioLoanList";

export const LoanSimulatorPageDesktop: React.FC<LoanSimulatorPageProps> = (
  props,
) => {
  const { t } = useV2Translation();
  const {
    loans,
    portfolioResult,
    isAuthenticated,
    canCreate,
    isSaving,
    handleAddLoan,
    handleUpdateLoan,
    handleRemoveLoan,
    handleToggleLoan,
    handleReset,
    handleSaveToErp,
  } = useLoanSimulatorPage(props);

  const isSimpleMode = loans.length === 1;
  const activeCount = loans.filter((l) => l.enabled).length;

  return (
    <div className={`w-full min-h-full space-y-5 ${props.className ?? ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <V2Text variant="body-sm" color="muted" className="min-w-0">
          {isSimpleMode
            ? t(
                "v2.loans.simulator.subtitle",
                "Nhập số tiền, lãi suất và thời gian vay để biết ngay số tiền cần trả mỗi tháng.",
              )
            : `${t(
                "v2.loans.portfolio.subtitle",
                "Nhập nhiều khoản vay với lãi suất và kỳ hạn khác nhau để mô phỏng dòng tiền gộp.",
              )} (${activeCount}/${loans.length} ${t("v2.loans.portfolio.activeText", "khoản đang bật")})`}
        </V2Text>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <V2Button
            variant="outline"
            size="sm"
            onClick={handleReset}
            leftIcon={<V2Icon icon={RotateCcw} size={15} />}
          >
            {t("v2.loans.action.reset", "Mặc định")}
          </V2Button>
          <V2Button
            variant="outline"
            size="sm"
            onClick={handleAddLoan}
            leftIcon={<V2Icon icon={Plus} size={15} />}
          >
            {isSimpleMode
              ? t(
                  "v2.loans.simulator.compareMultiple",
                  "So sánh nhiều khoản vay",
                )
              : t("v2.loans.action.addLoan", "Thêm khoản vay")}
          </V2Button>
          <V2Button
            variant="primary"
            size="sm"
            onClick={handleSaveToErp}
            isLoading={isSaving}
            disabled={isAuthenticated && !canCreate}
            title={
              isAuthenticated && !canCreate
                ? t(
                    "v2.loans.portfolio.noPermissionCreate",
                    "Bạn không có quyền lưu hoặc tạo khoản vay mới vào hệ thống.",
                  )
                : undefined
            }
          >
            {isAuthenticated
              ? t("v2.loans.simulator.saveToErp", "Lưu vào tài khoản")
              : t("v2.loans.simulator.loginToSave", "Đăng nhập để lưu")}
          </V2Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 flex flex-col">
          {isSimpleMode ? (
            <LoanSimulatorSimpleCard
              loan={loans[0]}
              onUpdate={handleUpdateLoan}
              className="h-full"
            />
          ) : (
            <PortfolioLoanList
              loans={loans}
              onUpdateLoan={handleUpdateLoan}
              onRemoveLoan={handleRemoveLoan}
              onToggleLoan={handleToggleLoan}
            />
          )}
        </div>
        <div className="lg:col-span-7 flex flex-col">
          <LoanCashflowChart
            className="h-full flex flex-col justify-between"
            schedule={portfolioResult.schedule}
            height={280}
            headerSlot={
              <LoanInstantSummary
                embedded
                monthlyAverage={portfolioResult.averageMonthlyPayment}
                firstMonthDue={portfolioResult.firstMonthPayment}
                totalPrincipal={portfolioResult.totalPrincipal}
                totalInterest={portfolioResult.totalInterest}
                totalRepayment={portfolioResult.totalRepayment}
              />
            }
          />
        </div>
      </div>

      <PortfolioScheduleTable schedule={portfolioResult.schedule} />
    </div>
  );
};
LoanSimulatorPageDesktop.displayName = "LoanSimulatorPageDesktop";
