import React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  DrawerField,
  DrawerSection,
  V2Combobox,
  V2DatePicker,
} from "@/v2/shared/components";
import {
  AmortizationMethod,
  getAmortizationMethodOptions,
} from "@/v2/core/loans";
import type { LoanFormValues } from "./LoanFormDrawer.type";

interface LoanFormAdvancedSectionProps {
  values: LoanFormValues;
  errors: Partial<Record<keyof LoanFormValues, string>>;
  handleChange: <K extends keyof LoanFormValues>(
    key: K,
    val: LoanFormValues[K],
  ) => void;
}

export const LoanFormAdvancedSection: React.FC<
  LoanFormAdvancedSectionProps
> = ({ values, errors, handleChange }) => {
  const { t } = useV2Translation();
  const methodOptions = getAmortizationMethodOptions(t);

  return (
    <DrawerSection
      title={t(
        "v2.loans.drawer.advancedSection",
        "Tùy chọn nâng cao (Kỳ đầu, cách tính lãi)",
      )}
      collapsible
    >
      <div className="space-y-3.5">
        <DrawerField
          label={t("v2.loans.form.firstPaymentDate", "Kỳ thanh toán đầu tiên")}
          error={errors.firstPaymentDate}
        >
          <V2DatePicker
            value={values.firstPaymentDate || null}
            onValueChange={(val) => handleChange("firstPaymentDate", val || "")}
            placeholder={t(
              "v2.loans.form.selectFirstPaymentDate",
              "Chọn ngày kỳ đầu",
            )}
            clearable={false}
            className="w-full"
          />
        </DrawerField>

        <DrawerField
          label={t("v2.loans.form.amortizationMethod", "Phương thức trả nợ")}
        >
          <V2Combobox
            options={methodOptions}
            value={values.amortizationMethod}
            onValueChange={(val) =>
              val &&
              handleChange("amortizationMethod", val as AmortizationMethod)
            }
            searchable={false}
            clearable={false}
            className="w-full"
          />
        </DrawerField>
      </div>
    </DrawerSection>
  );
};
LoanFormAdvancedSection.displayName = "LoanFormAdvancedSection";
