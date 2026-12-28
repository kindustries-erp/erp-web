import * as React from "react";
import { BusinessPartnerPicker } from "@/v2/core/business-partners";
import {
  CASHFLOW_FORM_SIDE_GRID,
  CashflowFormSection,
  CashflowFormSectionBox,
} from "@/v2/core/cashflow-vouchers";
import { DrawerField, V2Input, V2Textarea } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../cashflowManagement.locale";
import type { CashflowVoucherFormPartyProps } from "./CashflowVoucherForm.type";

/** Cột phải của form sao kê, sổ quỹ: đối tượng, thông tin trên sao kê và mã QR. */
export const CashflowVoucherFormParty: React.FC<
  CashflowVoucherFormPartyProps
> = ({
  sourceType,
  form,
  onChange,
  disabled = false,
  locked = false,
  qrSlot,
}) => {
  const { t } = useV2Translation();
  const k = (key: string) => t(`v2.cashflowManagement.voucherForm.${key}`);
  const base = disabled || locked;
  const nameLabel = k(`statementName.${sourceType}`);
  const codeLabel = t("v2.cashflowManagement.columns.referenceNumber");
  const descriptionLabel = t("v2.cashflowManagement.columns.description");

  return (
    <CashflowFormSectionBox
      section={CashflowFormSection.PARTY}
      title={k("section.party")}
    >
      <div className={CASHFLOW_FORM_SIDE_GRID}>
        <DrawerField label={k("partner")}>
          <BusinessPartnerPicker
            direction={form.direction === "OUT" ? "IN" : "OUT"}
            value={form.partner}
            selectedLabel={form.partnerLabel}
            onValueChange={(partner, partnerLabel) =>
              onChange({ partner, partnerLabel })
            }
            disabled={disabled}
          />
        </DrawerField>
        <DrawerField label={nameLabel}>
          <V2Input
            aria-label={nameLabel}
            value={form.correspondentName}
            onChange={(e) => onChange({ correspondentName: e.target.value })}
            disabled={base}
          />
        </DrawerField>
        <DrawerField label={codeLabel}>
          <V2Input
            aria-label={codeLabel}
            value={form.referenceNumber}
            onChange={(e) => onChange({ referenceNumber: e.target.value })}
            disabled={base}
          />
        </DrawerField>
        <DrawerField label={descriptionLabel}>
          <V2Textarea
            aria-label={descriptionLabel}
            rows={2}
            value={form.description}
            onChange={(e) => onChange({ description: e.target.value })}
            disabled={base}
          />
        </DrawerField>
        {qrSlot}
      </div>
    </CashflowFormSectionBox>
  );
};
CashflowVoucherFormParty.displayName = "CashflowVoucherFormParty";
