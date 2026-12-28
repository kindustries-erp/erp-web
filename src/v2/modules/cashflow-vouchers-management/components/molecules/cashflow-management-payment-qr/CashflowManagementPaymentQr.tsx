import * as React from "react";
import {
  buildCashflowTransferContent,
  CashflowPaymentQrSection,
  CashflowQrDetails,
  isCashflowAccountNumberInvalid,
  normalizeCashflowAccountNumber,
} from "@/v2/core/cashflow-vouchers";
import { resolveBankBin } from "@/v2/core/transfer-qr-core";
import { useV2CompanyProfile } from "@/v2/modules/company-profile-management";
import { useBanksCatalog } from "@/v2/modules/transfer-qr-bank-statements";
import { DrawerField, V2Combobox, V2Input } from "@/v2/shared/components";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../cashflowManagement.locale";
import type { CashflowBankAccount } from "../../../api/dtos/cashflowManagement.dto";
import { useCashflowAccountRowsQuery } from "../../../api/queries/useCashflowManagementQueries";
import {
  resolveCashflowReceiverQr,
  type CashflowReceiver,
} from "./cashflowManagementQr.rule";

export interface CashflowManagementPaymentQrProps {
  direction: "IN" | "OUT";
  amount: number | null;
  /** Nội dung chuyển khoản lấy theo diễn giải. */
  description: string | null;
  /** Tài khoản công ty của dòng sao kê. */
  bankAccountId: string | null;
  /** Dùng khi không đọc được danh sách tài khoản công ty. */
  companyAccount?: CashflowReceiver;
  /** Tài khoản đối ứng, dùng cho tiền ra. */
  correspondent: CashflowReceiver;
  /** Ghi ngân hàng, số tài khoản, chủ tài khoản phía trên mã (chỗ khác chưa hiện). */
  showAccount?: boolean;
  /** Có thì cho nhập ngân hàng và số tài khoản nhận (chỉ khi tạo tiền ra). */
  onCorrespondentChange?: (
    patch: Partial<Pick<CashflowReceiver, "bank" | "accountNumber">>,
  ) => void;
}

const isBankAccount = (row: object): row is CashflowBankAccount =>
  "accountNumber" in row;

/** Mã QR chuyển khoản của một dòng sao kê ngân hàng, dựng từ dữ liệu sẵn có. */
export const CashflowManagementPaymentQr: React.FC<
  CashflowManagementPaymentQrProps
> = ({
  direction,
  amount,
  description,
  bankAccountId,
  companyAccount,
  correspondent,
  showAccount,
  onCorrespondentChange,
}) => {
  const { t } = useV2Translation();
  const k = (key: string) => t(`v2.cashflowManagement.qr.${key}`);
  const banks = useBanksCatalog();
  const { data: profile } = useV2CompanyProfile();
  const isIn = direction === "IN";
  const accounts = useCashflowAccountRowsQuery("BANK", isIn).data;
  const own = accounts
    ?.filter(isBankAccount)
    .find((row) => row.id === bankAccountId);
  const receiver: CashflowReceiver | null = isIn
    ? own
      ? {
          bank: own.bankCode,
          accountNumber: own.accountNumber,
          accountName: profile?.companyName || own.accountName,
          companyAccountId: own.id,
        }
      : (companyAccount ?? null)
    : correspondent;
  const { value, gap } = resolveCashflowReceiverQr(
    direction,
    receiver,
    banks.findBank,
  );
  const bank =
    banks.findBank(correspondent.bank) ??
    resolveBankBin({ bankName: correspondent.bank });
  const editable = !isIn && !!onCorrespondentChange;
  const invalid = isCashflowAccountNumberInvalid(correspondent.accountNumber);

  return (
    <div
      className="flex flex-col gap-3"
      data-testid="cashflow-management-payment-qr"
    >
      {editable && (
        <>
          <DrawerField label={k("bank")}>
            <V2Combobox
              aria-label={k("bank")}
              options={banks.bankOptions}
              value={bank?.bin ?? null}
              onValueChange={(bin) =>
                onCorrespondentChange({
                  bank: bin ? (banks.findBank(bin)?.code ?? null) : null,
                })
              }
              placeholder={k("bankPlaceholder")}
              onSearchChange={banks.onSearchChange}
              onScrollBottom={banks.onScrollBottom}
              loading={banks.loading}
              fallbackLabel={bank?.code}
              clearable
            />
          </DrawerField>
          <DrawerField
            label={k("account")}
            error={invalid ? k("gap.invalidAccount") : undefined}
          >
            <V2Input
              aria-label={k("account")}
              value={correspondent.accountNumber ?? ""}
              error={invalid}
              onChange={(e) =>
                onCorrespondentChange({
                  accountNumber: normalizeCashflowAccountNumber(e.target.value),
                })
              }
            />
          </DrawerField>
        </>
      )}
      {gap ? (
        <V2Text
          as="p"
          variant="helper"
          color="muted"
          className="rounded-lg border border-dashed border-border p-3 text-center"
          data-testid="cashflow-management-qr-gap"
        >
          {k(`gap.${gap}`)}
        </V2Text>
      ) : (
        <CashflowPaymentQrSection
          stacked
          details={
            showAccount ? CashflowQrDetails.ACCOUNT : CashflowQrDetails.NONE
          }
          voucherType={isIn ? "RECEIPT" : "PAYMENT"}
          amount={amount}
          value={value}
          defaultContent={buildCashflowTransferContent({ note: description })}
          companyAccounts={[]}
          companyInfo={
            profile
              ? {
                  companyName: profile.companyName || undefined,
                  taxCode: profile.taxCode ?? undefined,
                  logo: profile.logo ?? undefined,
                }
              : undefined
          }
          banks={{ options: [], findBank: banks.findBank }}
        />
      )}
    </div>
  );
};
CashflowManagementPaymentQr.displayName = "CashflowManagementPaymentQr";
