import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "../../../debts.locale";
import { debtPartyTodo } from "../../../domain/rules/debtDiagnosis.rule";
import {
  DEBT_DIAGNOSIS_VERDICTS,
  type DebtDiagnosisCreateReceipt,
} from "../../../domain/types/debtDiagnosis.types";
import { debtsVi } from "../../../locales/debts.vi";
import { DebtDiagnosisChat } from "./DebtDiagnosisChat";
import { diagnosisAnswer, diagnosisLine } from "./debtDiagnosis.fixtures";

const viewport = { isMobile: false, isDesktop: true, isTablet: false };
vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: () => viewport,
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

const tree = (
  request: { question: string } | null,
  onCreateReceipt?: DebtDiagnosisCreateReceipt,
) => (
  <QueryClientProvider client={new QueryClient()}>
    <DebtDiagnosisChat
      api={api}
      request={request}
      onCreateReceipt={onCreateReceipt}
    />
  </QueryClientProvider>
);

describe("DebtDiagnosisChat", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    viewport.isMobile = false;
    api.ask.mockResolvedValue(diagnosisAnswer());
    api.confirm.mockResolvedValue(undefined);
    api.removeConfirmation.mockResolvedValue(undefined);
  });

  it("gõ câu hỏi, hiện hóa đơn, phiếu thu, sao kê và số còn thiếu", async () => {
    render(tree(null));
    fireEvent.click(
      screen.getByRole("button", { name: "Hỏi vì sao khách còn nợ" }),
    );
    const input = screen.getByPlaceholderText(/số phiếu hoặc số tiền/);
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
      /PDV-0001 · 30A12345: 1 phiếu, 1 cần xử lý, 0 đã xong/,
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

  it("có quyền tạo phiếu thu: mở form theo dòng sao kê, lưu xong thì hỏi lại", async () => {
    const onCreateReceipt = vi.fn();
    render(tree({ question: "30A12345" }, onCreateReceipt));
    fireEvent.click(
      await screen.findByRole("button", { name: "Tạo phiếu thu" }),
    );
    expect(
      screen.queryByRole("button", { name: /Đúng là tiền trả/ }),
    ).toBeNull();
    const [source, onCreated] = onCreateReceipt.mock.calls[0];
    expect(source).toMatchObject({
      case: { caseId: "c1" },
      party: "CUSTOMER",
      line: { id: "l1" },
    });
    act(() => onCreated());
    await waitFor(() => expect(api.ask).toHaveBeenCalledTimes(2));
  });

  it("điện thoại: tạm đóng chat để thấy form, lưu xong thì mở lại", async () => {
    viewport.isMobile = true;
    const onCreateReceipt = vi.fn();
    render(tree({ question: "30A12345" }, onCreateReceipt));
    fireEvent.click(
      await screen.findByRole("button", { name: "Tạo phiếu thu" }),
    );
    await waitFor(() =>
      expect(screen.queryByTestId("v2-floating-chat-sheet-body")).toBeNull(),
    );
    act(() => onCreateReceipt.mock.calls[0][1]());
    expect(
      await screen.findByTestId("debt-diagnosis-case-PDV-0001"),
    ).toBeDefined();
    await waitFor(() => expect(api.ask).toHaveBeenCalledTimes(2));
  });

  it("dòng đã có phiếu thu của chính phiếu này thì báo mã phiếu, không cho tạo nữa", async () => {
    api.ask.mockResolvedValue(
      diagnosisAnswer(diagnosisLine({ receiptCodes: ["PT-9"] })),
    );
    render(tree({ question: "30A12345" }, vi.fn()));
    expect(await screen.findByText("Đã có phiếu thu PT-9")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tạo phiếu thu" })).toBeNull();
  });

  it("bên trả đã hết nợ thì không cho tạo phiếu thu", async () => {
    const answer = diagnosisAnswer();
    answer.cases[0].parties[0].outstanding = 0;
    api.ask.mockResolvedValue(answer);
    render(tree({ question: "30A12345" }, vi.fn()));
    await screen.findByTestId("debt-diagnosis-case-PDV-0001");
    expect(screen.queryByRole("button", { name: "Tạo phiếu thu" })).toBeNull();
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

  it("số tiền khớp nhiều phiếu: ghi khoản khớp, chọn thì hỏi theo id phiếu", async () => {
    api.ask.mockResolvedValueOnce({
      type: "CHOICES",
      total: 12,
      choices: [
        {
          key: "c1",
          licensePlate: "30A12345",
          customerName: "Khách mẫu A",
          caseCount: 1,
          outstanding: 5000,
          query: "PDV-0001",
          match: {
            caseId: "c1",
            caseCode: "PDV-0001",
            matchedBy: ["CUSTOMER", "RECEIPT"],
            voucherCodes: ["PT-0001"],
          },
        },
      ],
    });
    render(tree({ question: "12tr5" }));
    const choice = await screen.findByRole("button", {
      name: /PDV-0001 · 30A12345/,
    });
    expect(screen.getByText(/Có 12 phiếu khớp, hiện 1 phiếu/)).toBeDefined();
    expect(choice.textContent).toMatch(
      /Khớp phần khách trả, phiếu thu PT-0001 · Còn nợ 5\.000/,
    );
    fireEvent.click(choice);
    await screen.findByTestId("debt-diagnosis-case-PDV-0001");
    expect(api.ask).toHaveBeenLastCalledWith("PDV-0001", "c1");
  });

  it("phiếu chưa có khoản phải thu: nêu trạng thái và cho mở phiếu", async () => {
    api.ask.mockResolvedValue({
      type: "NO_DEBT",
      total: 1,
      cases: [
        {
          caseId: "c9",
          caseCode: "PDV-0009",
          licensePlate: null,
          statusName: "Báo giá",
        },
      ],
    });
    render(tree({ question: "PDV-0009" }));
    expect(
      await screen.findByText(/PDV-0009 đang ở trạng thái Báo giá/),
    ).toBeDefined();
    expect(screen.getByRole("button", { name: "Mở PDV-0009" })).toBeDefined();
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
