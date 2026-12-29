import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import "../../home.locale";
import { HomeIntentList } from "./HomeIntentList";
import { INTENTS_FIXTURE } from "./HomeIntentList.fixture.data";

describe("HomeIntentList", () => {
  it("hiện đủ câu kèm nhãn trạng thái, mặc định thu gọn", () => {
    render(<HomeIntentList intents={INTENTS_FIXTURE} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("Có một phần")).toBeInTheDocument();
    expect(screen.getByText("Chưa hỗ trợ")).toBeInTheDocument();
    expect(screen.getByText("Có")).toBeInTheDocument();
    expect(screen.queryByText(/Tạo đề nghị”/)).toBeNull();
  });

  it("bấm câu thì bung các bước, phần chưa làm được và nút mở trang", () => {
    const onOpen = vi.fn();
    const intents = INTENTS_FIXTURE.map((intent) => ({
      ...intent,
      targets: intent.targets.map((target) => ({ ...target, onOpen })),
    }));
    render(<HomeIntentList intents={intents} />);
    const toggle = screen.getByRole("button", {
      name: "Tạo đề nghị mua hàng, dịch vụ để sếp duyệt",
    });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const item = screen.getByTestId("home-intent-payment-request");
    expect(within(item).getByText(/Tạo đề nghị”/)).toBeInTheDocument();
    expect(within(item).getByText("Phần chưa làm được")).toBeInTheDocument();

    const link = within(item).getByRole("link", { name: "Mở Mua hàng Garage" });
    expect(link).toHaveAttribute("href", "/garage-procurement?tab=requests");
    fireEvent.click(link);
    expect(onOpen).toHaveBeenCalledTimes(1);

    const locked = within(item).getByRole("button", {
      name: "Chi phí vận hành",
    });
    expect(locked).toBeDisabled();
    fireEvent.click(toggle);
    expect(within(item).queryByRole("link")).toBeNull();
  });

  it("câu chưa hỗ trợ chỉ có cách làm tạm, không có nút mở trang", () => {
    render(
      <HomeIntentList intents={INTENTS_FIXTURE} initialIntentId="accrual" />,
    );
    const item = screen.getByTestId("home-intent-accrual");
    expect(
      within(item).getByText("Phần mềm chưa có bút toán tự nhập."),
    ).toBeInTheDocument();
    expect(within(item).queryByRole("link")).toBeNull();
    expect(within(item).queryByRole("list")).toBeNull();
  });

  it("tìm không dấu theo câu hỏi và từ khóa", () => {
    const { rerender } = render(
      <HomeIntentList intents={INTENTS_FIXTURE} query="de nghi thanh toan" />,
    );
    expect(screen.getAllByTestId(/^home-intent-/)).toHaveLength(1);
    expect(
      screen.getByTestId("home-intent-payment-request"),
    ).toBeInTheDocument();
    rerender(<HomeIntentList intents={INTENTS_FIXTURE} query="xuat kho" />);
    expect(screen.getByTestId("home-intent-stock-in-out")).toBeInTheDocument();
    rerender(<HomeIntentList intents={INTENTS_FIXTURE} query="zzz" />);
    expect(
      screen.getByText("Không tìm thấy việc nào khớp"),
    ).toBeInTheDocument();
  });

  it("previewCount: hiện trước vài câu, bấm Xem tất cả thì hiện hết; đang tìm thì không cắt", () => {
    const { rerender } = render(
      <HomeIntentList intents={INTENTS_FIXTURE} previewCount={2} />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Xem tất cả 3 việc" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.queryByTestId("home-intent-show-all")).toBeNull();

    rerender(
      <HomeIntentList
        intents={INTENTS_FIXTURE}
        previewCount={1}
        query={INTENTS_FIXTURE[2].question}
      />,
    );
    expect(
      screen.getByTestId(`home-intent-${INTENTS_FIXTURE[2].id}`),
    ).toBeInTheDocument();
  });

  it("previewCount: mở tới một câu nằm ngoài phần xem trước thì vẫn thấy câu đó", () => {
    render(
      <HomeIntentList
        intents={INTENTS_FIXTURE}
        previewCount={1}
        initialIntentId={INTENTS_FIXTURE[2].id}
      />,
    );
    expect(
      screen.getByTestId(`home-intent-${INTENTS_FIXTURE[2].id}`),
    ).toBeInTheDocument();
  });
});
