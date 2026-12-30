import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "../../garageCases.locale";
import {
  GarageCaseQuestionChat,
  type GarageCaseQuestionChatProps,
} from "./GarageCaseQuestionChat";
import { answerCase, answerChoice } from "./garageCaseQuestion.fixtures";

const viewport = { isMobile: false, isDesktop: true, isTablet: false };
vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: () => viewport,
}));

const api = { ask: vi.fn() };
const onOpenCase = vi.fn();
const askFor = (
  question: string,
  renderDebt?: GarageCaseQuestionChatProps["renderDebt"],
) => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <GarageCaseQuestionChat
        api={api}
        onOpenCase={onOpenCase}
        renderDebt={renderDebt}
      />
    </QueryClientProvider>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Hỏi về phiếu dịch vụ" }));
  const input = screen.getByPlaceholderText(/Biển số, số phiếu/);
  fireEvent.change(input, { target: { value: question } });
  fireEvent.submit(input.closest("form")!);
};

describe("GarageCaseQuestionChat", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    viewport.isMobile = false;
  });

  it("phiếu chưa kết thúc: hiện số tạm tính, không kiểm tra công nợ", async () => {
    api.ask.mockResolvedValue({ type: "CASE", case: answerCase() });
    const renderDebt = vi.fn();
    askFor("2612-0065", renderDebt);
    const card = await screen.findByTestId("garage-case-question-card");
    expect(card.textContent).toMatch(/Báo giá/);
    expect(card.textContent).toMatch(/Chưa kết thúc/);
    expect(card.textContent).toMatch(/Còn thu \(tạm tính\).*10\.500\.000/);
    expect(renderDebt).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Mở phiếu" }));
    expect(onOpenCase).toHaveBeenCalledWith("c1");
  });

  it("phiếu hủy không có số còn thu", async () => {
    api.ask.mockResolvedValue({
      type: "CASE",
      case: answerCase({ status: "CANCELLED", statusName: "Phiếu hủy" }),
    });
    askFor("2612-0065");
    const card = await screen.findByTestId("garage-case-question-card");
    expect(card.textContent).not.toMatch(/Còn thu|Chưa kết thúc/);
  });

  it("phiếu có khoản phải thu: gắn phần công nợ; dữ liệu đổi thì hỏi lại phiếu", async () => {
    api.ask.mockResolvedValue({
      type: "CASE",
      case: answerCase({ status: "COMPLETED", outstandingAmount: 0 }),
    });
    const renderDebt = vi.fn<
      NonNullable<GarageCaseQuestionChatProps["renderDebt"]>
    >(() => <p>Bảng kiểm</p>);
    askFor("2612-0065", renderDebt);
    expect(await screen.findByText("Bảng kiểm")).toBeDefined();
    const control = renderDebt.mock.calls[0][1];
    act(() => control.refresh());
    await waitFor(() => expect(api.ask).toHaveBeenCalledTimes(2));
  });

  it("nhiều phiếu: ghi khoản khớp, chọn thì hỏi theo id", async () => {
    api.ask.mockResolvedValueOnce({
      type: "CHOICES",
      total: 12,
      choices: [answerChoice()],
    });
    api.ask.mockResolvedValue({ type: "CASE", case: answerCase() });
    askFor("12tr5");
    const choice = await screen.findByTestId("v2-chat-choice");
    expect(choice.textContent).toMatch(
      /GR-PDV2612-0065 · 51K12345Khớp tổng phiếu · Khách mẫu A · Báo giá · 18\/12\/2026/,
    );
    expect(screen.getByText(/hiện 1 phiếu mới nhất/)).toBeDefined();
    fireEvent.click(choice);
    await screen.findByTestId("garage-case-question-card");
    expect(api.ask).toHaveBeenLastCalledWith("GR-PDV2612-0065", "c1");
  });

  it("điện thoại: mở phiếu thì đóng chat; không thấy thì nói rõ", async () => {
    viewport.isMobile = true;
    api.ask.mockResolvedValue({ type: "CASE", case: answerCase() });
    askFor("2612-0065");
    fireEvent.click(await screen.findByRole("button", { name: "Mở phiếu" }));
    await waitFor(() =>
      expect(screen.queryByTestId("v2-floating-chat-sheet-body")).toBeNull(),
    );
  });

  it("không thấy phiếu", async () => {
    api.ask.mockResolvedValue({ type: "NOT_FOUND" });
    askFor("2612-9999");
    expect(
      await screen.findByText(/Không tìm thấy phiếu dịch vụ nào/),
    ).toBeDefined();
  });
});
