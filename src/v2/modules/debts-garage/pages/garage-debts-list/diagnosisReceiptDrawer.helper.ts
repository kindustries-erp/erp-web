import {
  debtLineCaution,
  type DebtDiagnosisReceiptSource,
} from "@/v2/core/debts";
import {
  GarageCashflowDrawerMode,
  type GarageCashflowDrawerState,
} from "@/v2/modules/cashflow-vouchers-garage";
import { createDebtDiagnosisReceipt } from "../../api/debtDiagnosisApi";

/**
 * Drawer "Tạo phiếu thu chi" mở từ một dòng sao kê trong chat: phiếu dịch vụ đang xem chọn sẵn, số tiền
 * chia tối đa bằng số còn nợ của bên trả. Lưu thì ghi phiếu và gắn sao kê, rồi báo chat hỏi lại.
 */
export function voucherDrawerStateFromBankLine(
  { case: item, party, line }: DebtDiagnosisReceiptSource,
  onCreated: () => void,
): GarageCashflowDrawerState {
  const isInsurer = party === "INSURER";
  const expectedOf = (p: typeof party) =>
    item.parties.find((x) => x.party === p)?.expected ?? null;
  const owedBy = (p: typeof party) =>
    item.parties.find((x) => x.party === p)?.outstanding ?? 0;
  return {
    mode: GarageCashflowDrawerMode.CREATE,
    voucherType: "RECEIPT",
    preset: {
      amount: line.amount,
      licensePlate: item.licensePlate ?? undefined,
      cases: [
        {
          option: {
            id: item.caseId,
            caseCode: item.caseCode,
            licensePlate: item.licensePlate,
            customerName: item.customerName,
            receivableBalance: item.outstanding,
            revenue: item.total,
            customerReceivable: expectedOf("CUSTOMER"),
            insurerReceivable: expectedOf("INSURER"),
          },
          amount: Math.min(line.amount, owedBy(party)),
        },
      ],
      statement: {
        code: line.code,
        date: line.date,
        isCash: line.sourceType === "CASH",
        bankAccountId: line.bankAccountId,
        senderName: line.senderName,
        description: line.description,
        caution: debtLineCaution(line),
        payerType: isInsurer ? "BH" : "KH",
        partnerName:
          (isInsurer ? item.insurerName : item.customerName) ??
          line.senderName ??
          "",
        debt: {
          caseId: item.caseId,
          KH: owedBy("CUSTOMER"),
          BH: owedBy("INSURER"),
        },
        create: async (payload) => {
          const result = await createDebtDiagnosisReceipt(line.id, payload);
          onCreated();
          return result;
        },
      },
    },
  };
}
