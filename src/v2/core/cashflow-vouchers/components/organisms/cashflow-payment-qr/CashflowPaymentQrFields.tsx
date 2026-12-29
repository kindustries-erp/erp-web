import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2NumberInput } from "@/v2/shared/components/atoms/v2-number-input";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { CASHFLOW_QR_CONTENT_MAX } from "../../../domain/rules/cashflowVoucherQr.rule";
import type { CashflowPaymentQrController } from "./CashflowPaymentQrSection.hook";
import type { CashflowPaymentQrSectionProps } from "./CashflowPaymentQrSection.type";

interface Props {
  qr: CashflowPaymentQrController;
  section: CashflowPaymentQrSectionProps;
}

/** Cột trái: phiếu thu chọn tài khoản công ty; phiếu chi nhập ngân hàng, số TK, tên người nhận. */
export function CashflowPaymentQrFields({ qr, section }: Props) {
  const { t } = useV2Translation();
  const k = (key: string) => t(`v2.cashflowVouchers.qr.${key}`);
  const readOnly = !qr.editable;
  const { info } = qr;

  return (
    <div className="space-y-3">
      {qr.isReceipt ? (
        <DrawerField label={k("companyAccount")}>
          <V2Combobox
            aria-label={k("companyAccount")}
            options={section.companyAccounts.map((a) => ({
              value: a.id,
              label: a.label,
            }))}
            value={info.accountId}
            onValueChange={(v) => v && qr.selectCompanyAccount(v)}
            disabled={readOnly}
            searchable={false}
            placeholder={k("selectCompanyAccount")}
          />
        </DrawerField>
      ) : (
        <>
          <DrawerField label={k("partnerBank")}>
            <V2Combobox
              aria-label={k("partnerBank")}
              options={section.banks.options}
              value={info.bin}
              onValueChange={(v) => v && qr.selectPartnerBank(v)}
              disabled={readOnly}
              placeholder={k("selectBank")}
              onSearchChange={section.banks.onSearchChange}
              onScrollBottom={section.banks.onScrollBottom}
              loading={section.banks.loading}
              fallbackLabel={info.bankCode || undefined}
            />
          </DrawerField>
          <DrawerField
            label={k("accountNumber")}
            error={qr.accountNumberInvalid ? k("accountNumberInvalid") : null}
          >
            <V2Input
              size="sm"
              data-testid="cashflow-qr-account-number"
              value={info.accountNumber}
              onChange={(e) => qr.setAccountNumber(e.target.value)}
              disabled={readOnly}
              error={qr.accountNumberInvalid}
              placeholder={k("accountNumberPlaceholder")}
            />
          </DrawerField>
          <DrawerField label={k("accountName")}>
            <V2Input
              size="sm"
              value={info.accountName}
              onChange={(e) => qr.setAccountName(e.target.value)}
              disabled={readOnly}
              placeholder={k("accountNamePlaceholder")}
            />
          </DrawerField>
        </>
      )}
      {!section.stacked && (
        <DrawerField label={k("amount")} helperText={k("amountHint")}>
          <V2NumberInput
            aria-label={k("amount")}
            value={section.amount}
            onValueChange={() => undefined}
            disabled
          />
        </DrawerField>
      )}
      <DrawerField label={k("content")}>
        <V2Input
          size="sm"
          data-testid="cashflow-qr-content"
          value={info.content}
          onChange={(e) => qr.setContent(e.target.value)}
          onBlur={() => qr.setContent(info.content.trim())}
          disabled={readOnly}
          maxLength={CASHFLOW_QR_CONTENT_MAX}
          placeholder={k("contentPlaceholder")}
        />
      </DrawerField>
    </div>
  );
}
