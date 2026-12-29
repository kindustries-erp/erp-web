import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../debts.locale";
import type { DebtDiagnosisCase } from "../../../domain/types/debtDiagnosis.types";
import { DebtDiagnosisCaseCard } from "./DebtDiagnosisCaseCard";
import { diagnosisAnswer, diagnosisLine } from "./debtDiagnosis.fixtures";

const openGlobalDocument = vi.fn<(doc: unknown) => boolean>(() => true);
vi.mock("@/v2/shared/stores/useV2GlobalDocumentDrawerStore", () => ({
  useV2GlobalDocumentDrawerStore: {
    getState: () => ({ openGlobalDocument }),
  },
}));

const base = diagnosisAnswer().cases[0];
const party = base.parties[0];
const show = (item: DebtDiagnosisCase) =>
  render(
    <DebtDiagnosisCaseCard
      item={item}
      onConfirm={vi.fn()}
      onRemove={vi.fn()}
    />,
  );
/** Phiếu đã thu đủ, phiếu thu đã gắn sao kê. */
const done: DebtDiagnosisCase = {
  ...base,
  outstanding: 0,
  parties: [
    {
      ...party,
      paid: party.expected,
      outstanding: 0,
      verdict: "PAID",
      foundAmount: 0,
      difference: 0,
      receipts: [
        { ...party.receipts[0], evidence: "LINKED", bankLine: diagnosisLine() },
      ],
      candidates: [],
    },
  ],
};

describe("DebtDiagnosisCaseCard", () => {
  beforeEach(() => vi.clearAllMocks());

  it("mở phiếu dịch vụ, phiếu thu, hóa đơn V2 và dòng sao kê bằng drawer cấp app", () => {
    show(base);
    const click = (name: string) =>
      fireEvent.click(screen.getByRole("button", { name }));
    click("Mở PDV-0001");
    click("Mở PT-0001");
    click("Mở 1966");
    click("Mở BNK-1");
    expect(openGlobalDocument.mock.calls.map(([doc]) => doc)).toEqual([
      { docType: "garage_case", recordId: "c1" },
      { docType: "cashflow_voucher", recordId: "r1" },
      { docType: "invoice", recordId: "i1" },
      { docType: "cashflow_management", recordId: "l1" },
    ]);
  });

  it("hóa đơn chỉ có ở bảng cũ thì mở bằng sự kiện màn hình hóa đơn cũ", () => {
    const heard = vi.fn();
    window.addEventListener("open_erp_document", heard);
    show({
      ...base,
      invoice: {
        ...base.invoice,
        items: [{ ...base.invoice.items[0], source: "V1" }],
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "Mở 1966" }));
    window.removeEventListener("open_erp_document", heard);
    expect((heard.mock.calls[0][0] as CustomEvent).detail).toEqual({
      type: "erp_invoice",
      id: "i1",
    });
    expect(openGlobalDocument).not.toHaveBeenCalled();
  });

  it("mã phiếu có nút sao chép; link 'Xem sao kê' thì không", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    show(done);
    fireEvent.click(
      screen.getByRole("button", { name: `Sao chép ${base.caseCode}` }),
    );
    await vi.waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(base.caseCode),
    );
    expect(openGlobalDocument).not.toHaveBeenCalled();
    expect(
      screen.queryByRole("button", { name: /^Sao chép .*sao kê/i }),
    ).toBeNull();
  });

  it("phiếu đã xong thu gọn, bấm mũi tên mới hiện bảng kiểm", () => {
    show(done);
    expect(screen.getByText("Đã xong")).toBeDefined();
    expect(screen.queryByTestId("debt-diagnosis-invoice")).toBeNull();
    fireEvent.click(
      screen.getByRole("button", { name: "Mở chi tiết PDV-0001" }),
    );
    expect(screen.getByTestId("debt-diagnosis-step-bank").textContent).toMatch(
      /Mọi phiếu thu đã gắn sao kê/,
    );
    expect(screen.queryByTestId("debt-diagnosis-todo")).toBeNull();
  });

  it("hóa đơn sai: dừng ở bước 1, không hiện bước phiếu thu và sao kê", () => {
    show({
      ...base,
      invoice: {
        ...base.invoice,
        status: "MISMATCH",
        actual: 5_000_000,
        difference: -3_648_700,
      },
      parties: [
        { ...party, verdict: "NOT_CHECKED", receipts: [], candidates: [] },
      ],
    });
    expect(screen.getByTestId("debt-diagnosis-todo").textContent).toMatch(
      /Sửa hóa đơn cho đúng 8\.648\.700/,
    );
    expect(screen.queryByTestId("debt-diagnosis-step-receipt")).toBeNull();
  });

  it("phiếu không xuất hóa đơn: kết luận theo phiếu thu, không đối chiếu sao kê", () => {
    show({
      ...base,
      invoice: {
        ...base.invoice,
        status: "NOT_REQUIRED",
        actual: 0,
        items: [],
      },
      parties: [
        {
          ...party,
          verdict: "UNDERPAID",
          foundAmount: 0,
          difference: 5_148_700,
          receipts: [
            {
              ...party.receipts[0],
              evidence: "NOT_REQUIRED",
              method: "Tiền mặt",
            },
          ],
          candidates: [],
        },
      ],
    });
    expect(screen.getByTestId("debt-diagnosis-invoice").textContent).toMatch(
      /Phiếu không xuất hóa đơn/,
    );
    expect(screen.getByTestId("debt-diagnosis-step-bank").textContent).toMatch(
      /Không đối chiếu sao kê/,
    );
    expect(screen.getByTestId("debt-diagnosis-todo").textContent).toMatch(
      /Khách còn thiếu 5\.148\.700/,
    );
  });
});
