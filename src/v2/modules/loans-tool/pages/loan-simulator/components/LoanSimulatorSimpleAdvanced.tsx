import React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  V2Combobox,
  V2DatePicker,
  V2Input,
  V2Text,
} from "@/v2/shared/components";
import {
  AmortizationMethod,
  getAmortizationMethodOptions,
  type PortfolioLoanItem,
} from "@/v2/core/loans";

interface LoanSimulatorSimpleAdvancedProps {
  loan: PortfolioLoanItem;
  onUpdate: (id: string, patch: Partial<PortfolioLoanItem>) => void;
}

export const LoanSimulatorSimpleAdvanced: React.FC<
  LoanSimulatorSimpleAdvancedProps
> = ({ loan, onUpdate }) => {
  const { t } = useV2Translation();
  const methodOptions = getAmortizationMethodOptions(t);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3">
      <div>
        <V2Text variant="caption" color="muted" className="mb-1 block">
          {t("v2.loans.form.method", "Phương thức trả nợ")}
        </V2Text>
        <V2Combobox
          value={loan.amortizationMethod}
          options={methodOptions}
          onValueChange={(val) =>
            onUpdate(loan.id, {
              amortizationMethod:
                (val as AmortizationMethod) || AmortizationMethod.AMORTIZED,
            })
          }
          searchable={false}
          clearable={false}
          className="w-full"
        />
      </div>

      <div>
        <V2Text variant="caption" color="muted" className="mb-1 block">
          {t("v2.loans.form.startDate", "Ngày giải ngân")}
        </V2Text>
        <V2DatePicker
          value={loan.startDate}
          onValueChange={(val) =>
            onUpdate(loan.id, {
              startDate: val || new Date().toISOString().split("T")[0],
            })
          }
          className="w-full"
        />
      </div>

      <div>
        <V2Text variant="caption" color="muted" className="mb-1 block">
          {t("v2.loans.form.title", "Tên khoản vay")}
        </V2Text>
        <V2Input
          sizeVariant="sm"
          value={loan.name}
          onChange={(e) => onUpdate(loan.id, { name: e.target.value })}
          placeholder={t("v2.loans.form.loanNamePlaceholder", "Tên khoản vay")}
          className="w-full"
        />
      </div>

      <div>
        <V2Text variant="caption" color="muted" className="mb-1 block">
          {t("v2.loans.form.lenderName", "Ngân hàng / Đơn vị cho vay")}
        </V2Text>
        <V2Input
          sizeVariant="sm"
          value={loan.lenderName || ""}
          onChange={(e) => onUpdate(loan.id, { lenderName: e.target.value })}
          placeholder={t(
            "v2.loans.form.lenderPlaceholder",
            "Ngân hàng / Đối tác",
          )}
          className="w-full"
        />
      </div>
    </div>
  );
};
LoanSimulatorSimpleAdvanced.displayName = "LoanSimulatorSimpleAdvanced";
