import * as React from "react";
import type { V2BranchOption } from "@/v2/shared/api/v2BranchOptionsApi";
import {
  DrawerField,
  DrawerSection,
  V2Combobox,
  V2DateTimePicker,
  V2Input,
  V2NumberInput,
  V2Textarea,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CashflowSourceType } from "../../api/dtos/cashflowManagement.dto";
import { CashflowManualLabelsSection } from "./CashflowManualDrawer.labels";
import type {
  CashflowManualFieldError,
  CashflowManualForm,
} from "./CashflowManualDrawer.helper";

export interface CashflowManualFormProps {
  sourceType: CashflowSourceType;
  form: CashflowManualForm;
  accountOptions: { value: string; label: string }[];
  branchOptions: V2BranchOption[];
  errorField: CashflowManualFieldError | null;
  onChange: (patch: Partial<CashflowManualForm>) => void;
}

/** Các mục nhập giao dịch nhập tay: thông tin giao dịch và nhãn quản lý. */
export const CashflowManualFormSections: React.FC<CashflowManualFormProps> = ({
  sourceType,
  form,
  accountOptions,
  branchOptions,
  errorField,
  onChange,
}) => {
  const { t } = useV2Translation();
  const m = (key: string) => t(`v2.cashflowManagement.manual.${key}`);
  const required = m("required");

  return (
    <>
      <DrawerSection title={m("general")}>
        <div className="grid gap-3 sm:grid-cols-2">
          <DrawerField
            label={m(sourceType === "BANK" ? "bankAccount" : "cashBook")}
            required
            error={errorField === "accountId" ? required : undefined}
            className="sm:col-span-2"
          >
            <V2Combobox
              options={accountOptions}
              value={form.accountId}
              onValueChange={(accountId) => onChange({ accountId })}
              placeholder={m("accountPlaceholder")}
            />
          </DrawerField>
          <DrawerField
            label={m("transactedAt")}
            required
            error={errorField === "transactedAt" ? required : undefined}
          >
            <V2DateTimePicker
              aria-label={m("transactedAt")}
              value={form.transactedAt}
              onValueChange={(transactedAt) => onChange({ transactedAt })}
              quickMinutesAgo={[0]}
              noFuture
            />
          </DrawerField>
          <DrawerField label={m("direction")} required>
            <V2Combobox
              aria-label={m("direction")}
              options={[
                { value: "IN", label: m("directionIN") },
                { value: "OUT", label: m("directionOUT") },
              ]}
              value={form.direction}
              onValueChange={(direction) =>
                onChange({ direction: direction === "OUT" ? "OUT" : "IN" })
              }
              searchable={false}
            />
          </DrawerField>
          <DrawerField
            label={m("amount")}
            required
            error={errorField === "amount" ? m("amountRule") : undefined}
          >
            <V2NumberInput
              value={form.amount}
              min={0}
              placeholder="0"
              onValueChange={(amount) => onChange({ amount })}
            />
          </DrawerField>
          <DrawerField label={m("referenceNumber")}>
            <V2Input
              value={form.referenceNumber}
              onChange={(e) => onChange({ referenceNumber: e.target.value })}
            />
          </DrawerField>
          <DrawerField label={m("correspondentName")} className="sm:col-span-2">
            <V2Input
              value={form.correspondentName}
              onChange={(e) => onChange({ correspondentName: e.target.value })}
            />
          </DrawerField>
          <DrawerField label={m("description")} className="sm:col-span-2">
            <V2Textarea
              rows={2}
              value={form.description}
              onChange={(e) => onChange({ description: e.target.value })}
            />
          </DrawerField>
        </div>
      </DrawerSection>
      <CashflowManualLabelsSection
        form={form}
        branchOptions={branchOptions}
        errorField={errorField}
        onChange={onChange}
      />
    </>
  );
};
CashflowManualFormSections.displayName = "CashflowManualFormSections";
