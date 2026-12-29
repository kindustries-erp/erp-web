import * as React from "react";
import {
  CASHFLOW_FORM_FULL,
  CASHFLOW_FORM_GRID,
  CASHFLOW_FORM_HALF,
  CashflowInvoiceStatusField,
  classificationOf,
} from "@/v2/core/cashflow-vouchers";
import { ClassificationAccounts } from "@/v2/core/posting-rules";
import { DrawerField, V2MultiCombobox } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CashflowVoucherFormMainProps } from "./CashflowVoucherForm.type";

/** Nhóm Quản lý: chi nhánh, hóa đơn và tài khoản hạch toán theo mục đích. */
export const CashflowVoucherFormOwn: React.FC<
  Pick<
    CashflowVoucherFormMainProps,
    "form" | "onChange" | "disabled" | "branchOptions"
  >
> = ({ form, onChange, disabled, branchOptions }) => {
  const { t } = useV2Translation();
  const branchLabel = t("v2.cashflowManagement.columns.branches");
  const group = classificationOf(form.purpose);
  return (
    <div className={CASHFLOW_FORM_GRID}>
      <DrawerField label={branchLabel} className={CASHFLOW_FORM_HALF}>
        <V2MultiCombobox
          aria-label={branchLabel}
          options={branchOptions}
          value={form.branchIds}
          onValueChange={(branchIds) => onChange({ branchIds })}
          disabled={disabled}
          clearable
        />
      </DrawerField>
      <CashflowInvoiceStatusField
        value={form.invoiceStatus}
        onChange={(invoiceStatus) => onChange({ invoiceStatus })}
        className={CASHFLOW_FORM_HALF}
      />
      <div className={CASHFLOW_FORM_FULL}>
        <ClassificationAccounts
          scope="CASHFLOW"
          direction={form.direction}
          classificationCode={
            group && form.purpose ? `${group}:${form.purpose}` : null
          }
        />
      </div>
    </div>
  );
};
CashflowVoucherFormOwn.displayName = "CashflowVoucherFormOwn";
