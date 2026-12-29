import * as React from "react";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import { CashflowManagementPaymentQr } from "../../components/molecules/cashflow-management-payment-qr";

/** Mã QR của dòng đã lưu, chỉ xem. Sổ quỹ là tiền mặt nên không có. */
export const CashflowRecordPaymentQr: React.FC<{
  record: CashflowManagementDetail;
  /** Màn xem tiền ra đã có dòng Tài khoản đối ứng phía trên. */
  editing?: boolean;
}> = ({ record, editing }) =>
  record.sourceType === "BANK" ? (
    <CashflowManagementPaymentQr
      direction={record.voucherType === "RECEIPT" ? "IN" : "OUT"}
      amount={Math.abs(record.signedAmount)}
      description={record.description}
      bankAccountId={record.bankAccountId}
      showAccount={editing || record.voucherType === "RECEIPT"}
      companyAccount={{
        bank: record.bankCode,
        accountNumber: record.accountNumber,
        accountName: null,
        companyAccountId: record.bankAccountId,
      }}
      correspondent={{
        bank: record.correspondentBank,
        accountNumber: record.correspondentAccount,
        accountName: record.correspondentName,
      }}
    />
  ) : null;
CashflowRecordPaymentQr.displayName = "CashflowRecordPaymentQr";
