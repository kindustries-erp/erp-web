import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "../../../cashflow-vouchers.locale";
import { CASHFLOW_ANSWER_VERDICTS } from "../../../domain/types/cashflowQuestion.types";
import {
  cashflowQuestionEn,
  cashflowQuestionVi,
} from "../../../locales/cashflowQuestion.locale";
import { CashflowQuestionChat } from "./CashflowQuestionChat";
import { answerLine } from "./cashflowQuestion.fixtures";

const viewport = { isMobile: false, isDesktop: true, isTablet: false };
vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: () => viewport,
}));

const ask = vi.fn();
const onOpenDetail = vi.fn();

const renderAndAsk = (question: string) => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CashflowQuestionChat api={{ ask }} onOpenDetail={onOpenDetail} />
    </QueryClientProvider>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Hỏi về dòng tiền" }));
  const input = screen.getByPlaceholderText(/Ví dụ/);
  fireEvent.change(input, { target: { value: question } });
  fireEvent.submit(input.closest("form")!);
};

describe("CashflowQuestionChat", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    viewport.isMobile = false;
    ask.mockResolvedValue({ type: "LINE", line: answerLine() });
  });

  it("một dòng khớp: hiện hóa đơn, số đã cấn, phần còn lại và mở được chi tiết", async () => {
    renderAndAsk("12.500.000 ngày 15/12");
    const card = await screen.findByTestId("cashflow-question-line");
    expect(ask).toHaveBeenCalledWith("12.500.000 ngày 15/12");
    expect(card.textContent).toMatch(/Thu 12\.500\.000/);
    expect(within(card).getByText("15/12/2026")).toBeInTheDocument();
    expect(within(card).getByText("C26T-45")).toBeInTheDocument();
    expect(within(card).getByText(/^Còn 2\.500\.000/)).toBeInTheDocument();
    expect(within(card).queryByText("Phiếu garage")).toBeNull();
    fireEvent.click(within(card).getByRole("button", { name: "Mở chi tiết" }));
    expect(onOpenDetail).toHaveBeenCalledWith("l1");
    expect(screen.getByTestId("cashflow-question-line")).toBeInTheDocument();
  });

  it("có phiếu garage thì hiện kèm biển số", async () => {
    ask.mockResolvedValue({
      type: "LINE",
      line: answerLine({
        garageVouchers: [
          { id: "g", voucherCode: "PT-1", licensePlate: "30A12345" },
        ],
      }),
    });
    renderAndAsk("x");
    expect(await screen.findByText("PT-1 · 30A12345")).toBeInTheDocument();
  });

  it("nhiều dòng: báo tổng số, chọn một dòng thì hỏi tiếp bằng mã", async () => {
    ask.mockResolvedValueOnce({
      type: "CHOICES",
      total: 25,
      choices: [
        answerLine(),
        answerLine({ id: "l2", voucherCode: "BNK-2", referenceNumber: "FT-2" }),
      ],
    });
    renderAndAsk("12.500.000");
    expect(
      await screen.findByText(/Có 25 dòng khớp, đang hiện 2 dòng/),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /FT-2/ }));
    await screen.findByTestId("cashflow-question-line");
    expect(ask).toHaveBeenLastCalledWith("BNK-2");
    expect(screen.getByText("FT-2")).toBeInTheDocument();
    expect(screen.queryByText("BNK-2")).toBeNull();
  });

  it("điện thoại: đóng chat trước khi mở chi tiết", async () => {
    viewport.isMobile = true;
    renderAndAsk("x");
    fireEvent.click(await screen.findByRole("button", { name: "Mở chi tiết" }));
    expect(onOpenDetail).toHaveBeenCalledWith("l1");
    await waitFor(() =>
      expect(screen.queryByTestId("v2-floating-chat-sheet-body")).toBeNull(),
    );
  });

  it("không thấy và lỗi server đều có câu trả lời", async () => {
    ask.mockResolvedValueOnce({ type: "NOT_FOUND" });
    renderAndAsk("9.999.000");
    expect(
      await screen.findByText(/Không thấy dòng tiền nào khớp/),
    ).toBeInTheDocument();
    ask.mockRejectedValueOnce({
      response: { data: { message: "Lỗi thử" } },
    });
    const input = screen.getByPlaceholderText(/Ví dụ/);
    fireEvent.change(input, { target: { value: "y" } });
    fireEvent.submit(input.closest("form")!);
    expect(await screen.findByText("Lỗi thử")).toBeInTheDocument();
  });

  it("mọi kết luận đều có chữ ở cả hai ngôn ngữ", () => {
    CASHFLOW_ANSWER_VERDICTS.forEach((v) => {
      expect(cashflowQuestionVi.verdict[v]).toBeTruthy();
      expect(cashflowQuestionEn.verdict[v]).toBeTruthy();
    });
  });
});
