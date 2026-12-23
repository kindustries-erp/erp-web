import * as React from "react";
import { BusinessPartnerPicker } from "@/v2/core/business-partners";
import { purposeOptionsFor } from "../../components/helpers/cashflowPurposeOptions";
import { V2Textarea } from "@/v2/shared/components/atoms/v2-textarea";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import { V2MultiCombobox } from "@/v2/shared/components/molecules/v2-multi-combobox";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2BranchOption } from "@/v2/shared/api/v2BranchOptionsApi";
import { CashflowInvoiceStatusField } from "@/v2/core/cashflow-vouchers";
import type { CashflowLabelDraft } from "./CashflowManagementDrawer.form.hook";

export interface CashflowLabelFormProps {
  draft: CashflowLabelDraft;
  onChange: (patch: Partial<CashflowLabelDraft>) => void;
  /** Dòng chi chọn nhà cung cấp, dòng thu chọn khách hàng. */
  voucherType: "RECEIPT" | "PAYMENT";
  branchOptions: V2BranchOption[];
}

/** Form sửa nhãn quản trị; dữ liệu gốc của sao kê không nằm ở đây. */
export const CashflowLabelForm: React.FC<CashflowLabelFormProps> = ({
  draft,
  onChange,
  voucherType,
  branchOptions,
}) => {
  const { t } = useV2Translation();
  const column = (key: string) => t(`v2.cashflowManagement.columns.${key}`);
  const noteLabel = t("v2.cashflowManagement.drawer.note");
  const direction = voucherType === "RECEIPT" ? "IN" : "OUT";
  const purposeOptions = purposeOptionsFor(direction, t);
  const group = draft.classification
    ? `${t("v2.cashflowVouchers.b03.group")}: ${t(`v2.cashflowVouchers.classification.${draft.classification}`)}`
    : undefined;

  return (
    <div className="flex flex-col gap-3">
      <DrawerField label={column("partner")}>
        <BusinessPartnerPicker
          direction={voucherType === "PAYMENT" ? "IN" : "OUT"}
          value={draft.partner}
          selectedLabel={draft.partnerLabel}
          onValueChange={(partner, partnerLabel) =>
            onChange({ partner, partnerLabel })
          }
        />
      </DrawerField>
      <DrawerField label={column("branches")}>
        <V2MultiCombobox
          aria-label={column("branches")}
          options={branchOptions}
          value={draft.branchIds}
          onValueChange={(branchIds) => onChange({ branchIds })}
          clearable
        />
      </DrawerField>
      <DrawerField label={column("purpose")} helperText={group}>
        <V2Combobox
          aria-label={column("purpose")}
          options={purposeOptions}
          value={draft.purpose}
          onValueChange={(purpose) => onChange({ purpose })}
          clearable
        />
      </DrawerField>
      <CashflowInvoiceStatusField
        value={draft.invoiceStatus}
        onChange={(invoiceStatus) => onChange({ invoiceStatus })}
      />
      <DrawerField label={noteLabel}>
        <V2Textarea
          aria-label={noteLabel}
          rows={3}
          value={draft.note}
          onChange={(e) => onChange({ note: e.target.value })}
        />
      </DrawerField>
    </div>
  );
};
CashflowLabelForm.displayName = "CashflowLabelForm";
