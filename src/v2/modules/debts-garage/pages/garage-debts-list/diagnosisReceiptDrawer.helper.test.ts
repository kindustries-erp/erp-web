import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DebtDiagnosisCase } from "@/v2/core/debts";
import { createDebtDiagnosisReceipt } from "../../api/debtDiagnosisApi";
import { voucherDrawerStateFromBankLine } from "./diagnosisReceiptDrawer.helper";

vi.mock("../../api/debtDiagnosisApi", () => ({
  createDebtDiagnosisReceipt: vi.fn(),
}));

const party = (name: "CUSTOMER" | "INSURER", outstanding: number) => ({
  party: name,
  expected: outstanding,
  outstanding,
});
const item = {
  caseId: "c1",
  caseCode: "PDV-1",
  licensePlate: "30A12345",
  customerName: "Khách A",
  insurerName: "Bảo hiểm A",
  total: 10,
  outstanding: 10,
  parties: [party("CUSTOMER", 6), party("INSURER", 4)],
} as unknown as DebtDiagnosisCase;
const line = (amount: number) => ({
  id: "l1",
  code: "BNK-1",
  sourceType: "BANK",
  bankAccountId: "acc-2",
  date: "2026-12-20",
  amount,
  available: amount,
  senderName: "NGUOI GUI",
  description: null,
  signals: [],
  strength: "POSSIBLE" as const,
  usedByCaseCodes: [],
  receiptCodes: [],
  confirmation: null,
});

describe("voucherDrawerStateFromBankLine", () => {
  beforeEach(() => vi.clearAllMocks());

  it("số tiền phiếu là số sao kê, chia tối đa bằng số bên đó còn nợ", () => {
    const { preset } = voucherDrawerStateFromBankLine(
      { case: item, party: "CUSTOMER", line: line(9) },
      vi.fn(),
    );
    expect(preset?.amount).toBe(9);
    expect(preset?.cases?.[0]).toMatchObject({
      amount: 6,
      option: { id: "c1", receivableBalance: 10 },
    });
    expect(preset?.statement).toMatchObject({
      date: "2026-12-20",
      bankAccountId: "acc-2",
      payerType: "KH",
      partnerName: "Khách A",
      caution: "weak",
      isCash: false,
      debt: { caseId: "c1", KH: 6, BH: 4 },
    });
  });

  it("bảo hiểm trả: điền tên bảo hiểm; sao kê ít hơn nợ thì chia hết sao kê", () => {
    const { preset } = voucherDrawerStateFromBankLine(
      { case: item, party: "INSURER", line: line(3) },
      vi.fn(),
    );
    expect(preset?.cases?.[0].amount).toBe(3);
    expect(preset?.statement).toMatchObject({
      payerType: "BH",
      partnerName: "Bảo hiểm A",
    });
  });

  it("lưu xong mới báo chat hỏi lại; lỗi thì không báo", async () => {
    const done = vi.fn();
    const create = voucherDrawerStateFromBankLine(
      { case: item, party: "CUSTOMER", line: line(5) },
      done,
    ).preset!.statement!.create;
    vi.mocked(createDebtDiagnosisReceipt).mockRejectedValueOnce(new Error("x"));
    await expect(create({} as never)).rejects.toThrow("x");
    expect(done).not.toHaveBeenCalled();
    vi.mocked(createDebtDiagnosisReceipt).mockResolvedValueOnce({} as never);
    await create({} as never);
    expect(createDebtDiagnosisReceipt).toHaveBeenLastCalledWith("l1", {});
    expect(done).toHaveBeenCalledTimes(1);
  });
});
