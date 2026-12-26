import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "../../../debts.locale";
import { debtPartyTodo } from "../../../domain/rules/debtDiagnosis.rule";
import { DEBT_DIAGNOSIS_VERDICTS } from "../../../domain/types/debtDiagnosis.types";
import { debtsVi } from "../../../locales/debts.vi";
import { DebtDiagnosisChat } from "./DebtDiagnosisChat";
import { diagnosisAnswer, diagnosisLine } from "./debtDiagnosis.fixtures";

vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: () => ({ isMobile: false, isDesktop: true, isTablet: false }),
}));

const api = {
  ask: vi.fn(),
  confirm: vi.fn(),
  removeConfirmation: vi.fn(),
};
const confirmed = diagnosisLine({
  confirmation: {
    id: "f1",
    party: "CUSTOMER",
    byName: "ke.toan",
    at: "2026-12-24T03:00:00.000Z",
  },
});

const tree = (request: { question: string } | null) => (
  <QueryClientProvider client={new QueryClient()}>
    <DebtDiagnosisChat api={api} request={request} />
  </QueryClientProvider>
);

describe("DebtDiagnosisChat", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    api.ask.mockResolvedValue(diagnosisAnswer());
    api.confirm.mockResolvedValue(undefined);
    api.removeConfirmation.mockResolvedValue(undefined);
  });

  it("gõ câu hỏi, hiện hóa đơn, phiếu thu, sao kê và số còn thiếu", async () => {
    render(tree(null));
    fireEvent.click(
      screen.getByRole("button", { name: "Hỏi vì sao khách còn nợ" }),
    );
    const input = screen.getByPlaceholderText(/50E95703/);
    fireEvent.change(input, { target: { value: "30A12345" } });
    fireEvent.submit(input.closest("form")!);
    const card = await screen.findByTestId("debt-diagnosis-case-PDV-0001");
    expect(api.ask).toHaveBeenCalledWith("30A12345");
    expect(card.getAttribute("data-needs-action")).toBe("true");
    expect(
      within(card).getByTestId("debt-diagnosis-invoice").textContent,
    ).toMatch(/1\. Hóa đơn: Đúng 8\.648\.700/);
    expect(
      within(card).getByTestId("debt-diagnosis-step-receipt").textContent,
    ).toMatch(/Đã thu 3\.500\.000 đ, còn thiếu 5\.148\.700/);
    expect(
      within(card).getByTestId("debt-diagnosis-step-bank").textContent,
    ).toMatch(/1 phiếu thu chưa gắn sao kê/);
    expect(
      within(card).getByText("Chưa gắn sao kê, không thấy dòng khớp"),
    ).toBeDefined();
    expect(within(card).getByTestId("debt-diagnosis-todo").textContent).toMatch(
      /Việc cần làm: .*còn thiếu 148\.700/,
    );
    expect(screen.getByTestId("debt-diagnosis-summary").textContent).toMatch(
      /30A12345: 1 phiếu, 1 cần xử lý, 0 đã xong/,
    );
    expect(screen.getByText(/đến 17\/12\/2026/)).toBeDefined();
  });

  it("nhận câu hỏi từ drawer, chỉ hỏi một lần cho mỗi yêu cầu", async () => {
    const request = { question: "30A12345" };
    const view = render(tree(request));
    await screen.findByTestId("debt-diagnosis-case-PDV-0001");
    view.rerender(tree(request));
    expect(api.ask).toHaveBeenCalledTimes(1);
  });

  it("xác nhận dòng tiền rồi hỏi lại để cập nhật", async () => {
    api.ask
      .mockResolvedValueOnce(diagnosisAnswer())
      .mockResolvedValue(diagnosisAnswer(confirmed));
    render(tree({ question: "30A12345" }));
    fireEvent.click(
      await screen.findByRole("button", { name: /Đúng là tiền trả/ }),
    );
    expect(await screen.findByText(/Đã xác nhận 24\/12\/2026/)).toBeDefined();
    expect(api.confirm).toHaveBeenCalledWith({
      caseId: "c1",
      managementId: "l1",
      party: "CUSTOMER",
    });
  });

  it("bỏ xác nhận phải qua hộp xác nhận", async () => {
    api.ask.mockResolvedValue(diagnosisAnswer(confirmed));
    render(tree({ question: "30A12345" }));
    fireEvent.click(await screen.findByRole("button", { name: "Bỏ xác nhận" }));
    expect(api.removeConfirmation).not.toHaveBeenCalled();
    await screen.findByText("Bỏ xác nhận dòng tiền?");
    api.ask.mockResolvedValue(diagnosisAnswer());
    const buttons = screen.getAllByRole("button", {
      name: "Bỏ xác nhận",
      hidden: true,
    });
    fireEvent.click(buttons[buttons.length - 1]);
    await screen.findByRole("button", { name: /Đúng là tiền trả/ });
    expect(api.removeConfirmation).toHaveBeenCalledWith("f1");
  });

  it("nhiều xe thì chọn một xe để hỏi tiếp", async () => {
    api.ask.mockResolvedValueOnce({
      type: "CHOICES",
      total: 1,
      choices: [
        {
          key: "k",
          licensePlate: "30A12345",
          customerName: "Khách mẫu A",
          caseCount: 1,
          outstanding: 5,
          query: "30A12345",
        },
      ],
    });
    render(tree({ question: "mẫu" }));
    fireEvent.click(await screen.findByRole("button", { name: /30A12345 ·/ }));
    await screen.findByTestId("debt-diagnosis-case-PDV-0001");
    expect(api.ask).toHaveBeenLastCalledWith("30A12345");
  });

  it("hiện lỗi của server; mọi kết luận đều có chữ", async () => {
    api.ask.mockRejectedValue({ response: { data: { message: "Lỗi thử" } } });
    render(tree({ question: "x" }));
    expect(await screen.findByText("Lỗi thử")).toBeDefined();
    DEBT_DIAGNOSIS_VERDICTS.forEach((v) => {
      const todo = debtPartyTodo(v);
      if (todo) expect(debtsVi.diagnosis.todo[todo]).toBeTruthy();
    });
  });
});
