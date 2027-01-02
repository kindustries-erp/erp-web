import * as React from "react";
import {
  CashflowVoucherFormLayout,
  classificationOf,
} from "@/v2/core/cashflow-vouchers";
import {
  DrawerField,
  V2Combobox,
  V2DateTimePicker,
  V2Textarea,
} from "@/v2/shared/components";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2MoneyInput } from "@/v2/shared/components/molecules/v2-money-input";
import {
  V2RadioCardGroup,
  V2RadioCardLayout,
} from "@/v2/shared/components/molecules/v2-radio-card-group";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../cashflowManagement.locale";
import { usePurposeAccountsQuery } from "../../api/queries/usePurposeAccountsQuery";
import { purposeOptionsFor } from "../../components/helpers/cashflowPurposeOptions";
import { CashflowVoucherFormOwn } from "./CashflowVoucherForm.own";
import type { CashflowVoucherFormMainProps } from "./CashflowVoucherForm.type";

/** Cột trái của form sao kê, sổ quỹ: cùng thứ tự ô với phiếu thu chi garage. */
export const CashflowVoucherFormMain: React.FC<
  CashflowVoucherFormMainProps
> = ({
  sourceType,
  form,
  onChange,
  errorField = null,
  disabled = false,
  locked = false,
  accountOptions,
  branchOptions,
  attachmentSlot,
}) => {
  const { t } = useV2Translation();
  const k = (key: string) => t(`v2.cashflowManagement.voucherForm.${key}`);
  const accounts = usePurposeAccountsQuery();
  const base = disabled || locked;
  const required = (field: typeof errorField) =>
    errorField === field ? k("required") : undefined;
  const group = classificationOf(form.purpose);
  const accountLabel = k(`account.${sourceType}`);
  const purposeLabel = t("v2.cashflowManagement.columns.purpose");

  return (
    <CashflowVoucherFormLayout
      titles={{
        info: k("section.info"),
        own: k("section.own"),
        attachments: k("section.attachments"),
        note: k("section.note"),
      }}
      type={
        <div className="flex flex-wrap items-center gap-1.5">
          <V2RadioCardGroup
            name="direction"
            ariaLabel={k("direction")}
            layout={V2RadioCardLayout.INLINE}
            options={(["IN", "OUT"] as const).map((value) => ({
              value,
              label: k(`directions.${value}`),
              disabled: base,
            }))}
            value={form.direction}
            onValueChange={(direction) => onChange({ direction })}
          />
          <V2Text variant="helper" color="muted">
            {k(locked ? "lockedHint" : `directionHint.${form.direction}`)}
          </V2Text>
        </div>
      }
      main={
        <>
          <DrawerField
            label={k("amount")}
            required
            error={errorField === "amount" ? k("amountRule") : undefined}
          >
            <V2MoneyInput
              aria-label={k("amount")}
              value={form.amount}
              onValueChange={(amount) => onChange({ amount })}
              placeholder={k("amountPlaceholder")}
              disabled={base}
            />
          </DrawerField>
          <DrawerField
            label={k("transactedAt")}
            required
            error={required("transactedAt")}
          >
            <V2DateTimePicker
              aria-label={k("transactedAt")}
              value={form.transactedAt}
              onValueChange={(transactedAt) => onChange({ transactedAt })}
              noFuture
              disabled={base}
            />
          </DrawerField>
          <DrawerField
            label={accountLabel}
            required
            error={required("accountId")}
          >
            <V2Combobox
              aria-label={accountLabel}
              options={accountOptions}
              value={form.accountId}
              onValueChange={(accountId) => onChange({ accountId })}
              placeholder={k("accountPlaceholder")}
              disabled={base}
            />
          </DrawerField>
          <DrawerField
            label={purposeLabel}
            helperText={
              group
                ? `${t("v2.cashflowVouchers.b03.group")}: ${t(`v2.cashflowVouchers.classification.${group}`)}`
                : undefined
            }
            error={errorField === "purpose" ? k("purposeDirection") : undefined}
          >
            <V2Combobox
              aria-label={purposeLabel}
              options={purposeOptionsFor(form.direction, t, accounts.data)}
              value={form.purpose}
              onValueChange={(purpose) => onChange({ purpose })}
              disabled={disabled}
              clearable
            />
          </DrawerField>
        </>
      }
      own={
        <CashflowVoucherFormOwn
          form={form}
          onChange={onChange}
          disabled={disabled}
          branchOptions={branchOptions}
        />
      }
      attachments={attachmentSlot}
      note={
        <V2Textarea
          aria-label={k("section.note")}
          rows={3}
          value={form.note}
          onChange={(e) => onChange({ note: e.target.value })}
          placeholder={k("notePlaceholder")}
          disabled={disabled}
        />
      }
    />
  );
};
CashflowVoucherFormMain.displayName = "CashflowVoucherFormMain";
