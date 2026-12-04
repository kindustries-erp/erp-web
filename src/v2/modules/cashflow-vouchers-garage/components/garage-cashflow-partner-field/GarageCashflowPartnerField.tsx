import * as React from "react";
import {
  applyCashflowPartner,
  CashflowPartnerAutocomplete,
  type CashflowPartnerSuggestion,
  type CashflowVoucherQrFields,
} from "@/v2/core/cashflow-vouchers";
import {
  switchGarageVoucherPayer,
  type GarageCaseVoucherDraft,
  type GarageCaseVoucherErrors,
  type GarageVoucherPayer,
} from "@/v2/core/cases-garage";
import { DrawerField } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useGarageCashflowPartnerSuggestions } from "../../api/queries/useGarageCashflowPartnerSuggestions";

const PAYERS: readonly string[] = ["KH", "BH"];

export interface GarageCashflowPartnerFieldProps {
  draft: GarageCaseVoucherDraft;
  onDraftChange: (draft: GarageCaseVoucherDraft) => void;
  /** Phiếu chi: nhận tài khoản nhận của đối tượng đã chọn. Không truyền thì chỉ điền tên. */
  onQrChange?: (patch: CashflowVoucherQrFields) => void;
  errors?: GarageCaseVoucherErrors;
  disabled?: boolean;
}

/** Ô Đối tượng có gợi ý từ danh bạ thu chi garage; chọn thì điền tên, bên trả, tài khoản nhận. */
export function GarageCashflowPartnerField({
  draft,
  onDraftChange,
  onQrChange,
  errors,
  disabled,
}: GarageCashflowPartnerFieldProps) {
  const { t } = useV2Translation();
  const [search, setSearch] = React.useState("");
  const { partners, loading } = useGarageCashflowPartnerSuggestions(
    search,
    !disabled,
  );
  const code = errors?.partnerName;

  const select = (partner: CashflowPartnerSuggestion) => {
    const patch = applyCashflowPartner(partner, draft.voucherType);
    let next = { ...draft, partnerName: patch.partnerName };
    if (patch.payerType && PAYERS.includes(patch.payerType))
      next = switchGarageVoucherPayer(
        next,
        patch.payerType as GarageVoucherPayer,
      );
    onDraftChange(next);
    if (patch.qr) onQrChange?.(patch.qr);
  };

  return (
    <DrawerField
      label={t("v2.garageCaseVouchers.form.partnerName")}
      error={code ? t(`v2.garageCaseVouchers.form.error.${code}`) : undefined}
    >
      <CashflowPartnerAutocomplete
        value={draft.partnerName}
        onChange={(name) => onDraftChange({ ...draft, partnerName: name })}
        partners={partners}
        onSelect={select}
        onSearchChange={setSearch}
        loading={loading}
        disabled={disabled}
        invalid={!!code}
      />
    </DrawerField>
  );
}
