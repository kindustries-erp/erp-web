import * as React from "react";
import { BusinessPartnerPicker } from "@/v2/core/business-partners";
import {
  CASHFLOW_CLASSIFICATION_VALUES,
  CASHFLOW_PURPOSES_BY_CLASSIFICATION,
  type CashflowClassification,
} from "@/v2/core/cashflow-vouchers";
import { CashflowHasInvoiceField } from "../../components/molecules/cashflow-has-invoice-field";
import type { V2BranchOption } from "@/v2/shared/api/v2BranchOptionsApi";
import {
  DrawerField,
  DrawerSection,
  V2Combobox,
  V2MultiCombobox,
  V2Textarea,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  CashflowManualFieldError,
  CashflowManualForm,
} from "./CashflowManualDrawer.helper";

export interface CashflowManualLabelsSectionProps {
  form: CashflowManualForm;
  branchOptions: V2BranchOption[];
  errorField: CashflowManualFieldError | null;
  onChange: (patch: Partial<CashflowManualForm>) => void;
}

/** Mục nhãn quản lý của giao dịch nhập tay: đối tác, chi nhánh, phân loại, mục đích, ghi chú. */
export const CashflowManualLabelsSection: React.FC<
  CashflowManualLabelsSectionProps
> = ({ form, branchOptions, errorField, onChange }) => {
  const { t } = useV2Translation();
  const m = (key: string) => t(`v2.cashflowManagement.manual.${key}`);
  const col = (key: string) => t(`v2.cashflowManagement.columns.${key}`);
  const option = (group: string) => (value: string) => ({
    value,
    label: t(`v2.cashflowVouchers.${group}.${value}`),
  });
  const purposes = form.classification
    ? CASHFLOW_PURPOSES_BY_CLASSIFICATION[
        form.classification as CashflowClassification
      ]
    : [];

  return (
    <DrawerSection title={m("labels")}>
      <div className="grid gap-3 sm:grid-cols-2">
        <DrawerField label={col("partner")} className="sm:col-span-2">
          <BusinessPartnerPicker
            direction={form.direction === "OUT" ? "IN" : "OUT"}
            value={form.partner}
            selectedLabel={form.partnerLabel}
            onValueChange={(partner, partnerLabel) =>
              onChange({ partner, partnerLabel })
            }
          />
        </DrawerField>
        <DrawerField label={col("branches")} className="sm:col-span-2">
          <V2MultiCombobox
            aria-label={col("branches")}
            options={branchOptions}
            value={form.branchIds}
            onValueChange={(branchIds) => onChange({ branchIds })}
            clearable
          />
        </DrawerField>
        <DrawerField
          label={col("classification")}
          error={errorField === "classification" ? m("pairRule") : undefined}
        >
          <V2Combobox
            aria-label={col("classification")}
            options={CASHFLOW_CLASSIFICATION_VALUES.map(
              option("classification"),
            )}
            value={form.classification}
            onValueChange={(classification) => onChange({ classification })}
            searchable={false}
            clearable
          />
        </DrawerField>
        <DrawerField label={col("purpose")}>
          <V2Combobox
            aria-label={col("purpose")}
            options={purposes.map(option("purpose"))}
            value={form.purpose}
            onValueChange={(purpose) => onChange({ purpose })}
            disabled={!form.classification}
            clearable
          />
        </DrawerField>
        <CashflowHasInvoiceField
          value={form.hasInvoice}
          onChange={(hasInvoice) => onChange({ hasInvoice })}
          className="sm:col-span-2"
        />
        <DrawerField
          label={t("v2.cashflowManagement.drawer.note")}
          className="sm:col-span-2"
        >
          <V2Textarea
            rows={2}
            value={form.note}
            onChange={(e) => onChange({ note: e.target.value })}
          />
        </DrawerField>
      </div>
    </DrawerSection>
  );
};
CashflowManualLabelsSection.displayName = "CashflowManualLabelsSection";
