import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { V2QuestionChat } from "./V2QuestionChat";

vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: () => ({ isMobile: false }),
}));

const setup = (busy = false) => {
  const onAsk = vi.fn();
  render(
    <V2QuestionChat<string>
      open
      onOpenChange={vi.fn()}
      title="Hỏi đáp"
      launcherLabel="Mở"
      greeting="Xin chào"
      placeholder="Câu hỏi"
      sendLabel="Gửi"
      busyLabel="Đang tra"
      busy={busy}
      onAsk={onAsk}
      renderAnswer={(answer, entry) => <p>{`${entry.question}: ${answer}`}</p>}
      entries={[
        { id: 0, question: "Một", query: "Một", answer: "đúng" },
        { id: 1, question: "Hai", query: "Hai", error: "Lỗi thử" },
      ]}
    />,
  );
  return onAsk;
};

describe("V2QuestionChat", () => {
  it("hiện lời chào, câu hỏi, thẻ trả lời riêng và lỗi", () => {
    setup();
    expect(screen.getByText("Xin chào")).toBeInTheDocument();
    expect(screen.getByText("Một: đúng")).toBeInTheDocument();
    expect(screen.getByText("Lỗi thử")).toBeInTheDocument();
  });

  it("gửi câu hỏi từ ô soạn", () => {
    const onAsk = setup();
    const input = screen.getByPlaceholderText("Câu hỏi");
    fireEvent.change(input, { target: { value: "Ba" } });
    fireEvent.submit(input.closest("form")!);
    expect(onAsk).toHaveBeenCalledWith("Ba");
  });

  it("đang tra thì khóa ô soạn", () => {
    setup(true);
    expect(screen.getByPlaceholderText("Câu hỏi")).toBeDisabled();
  });
});
