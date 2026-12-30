import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import * as viewportHook from "@/v2/shared/hooks/useViewport";
import { V2SubtotalSummaryCell } from "./V2SubtotalSummaryCell";
import { CLOSE_DELAY_MS, OPEN_DELAY_MS } from "./V2SubtotalSummaryCell.hook";

const trigger = (name = /Xem chi tiết số (liệu|dòng)/) =>
  screen.getByRole("button", { name });

describe("V2SubtotalSummaryCell", () => {
  beforeEach(() => {
    useV2LocaleStore.setState({ locale: "vi" });
    vi.spyOn(viewportHook, "useViewport").mockReturnValue({
      width: 1280,
      height: 800,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("hiển thị giá trị trang hiện tại theo định dạng số lượng có đơn vị", () => {
    render(
      <V2SubtotalSummaryCell
        variant="qty"
        pageValue={1200}
        totalValue={5000}
        unit="kg"
      />,
    );
    expect(trigger()).toHaveTextContent("1.200 kg");
  });

  it("displayMode=total hiển thị tổng toàn bộ", () => {
    render(
      <V2SubtotalSummaryCell
        variant="amount"
        pageValue={1500}
        totalValue={9000}
        displayMode="total"
      />,
    );
    expect(trigger()).toHaveTextContent("9.000 đ");
  });

  it("renders label variant with custom or default label", () => {
    const { rerender } = render(
      <V2SubtotalSummaryCell variant="label" pageValue={20} totalValue={500} />,
    );
    expect(trigger()).toHaveTextContent("Tổng cộng:");

    rerender(
      <V2SubtotalSummaryCell
        variant="label"
        label="Tổng phát sinh:"
        pageValue={20}
        totalValue={500}
      />,
    );
    expect(trigger()).toHaveTextContent("Tổng phát sinh:");
  });

  it("hover đủ delay thì mở popover, không mở sớm hơn", () => {
    vi.useFakeTimers();
    render(
      <V2SubtotalSummaryCell variant="count" pageValue={3} totalValue={10} />,
    );
    fireEvent.pointerEnter(trigger());
    act(() => vi.advanceTimersByTime(OPEN_DELAY_MS - 1));
    expect(screen.queryByText("Tổng toàn bộ")).toBeNull();
    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByText("Tổng toàn bộ")).toBeInTheDocument();
  });

  it("click mở popover", () => {
    render(
      <V2SubtotalSummaryCell variant="qty" pageValue={1} totalValue={2} />,
    );
    fireEvent.click(trigger());
    expect(screen.getByText("Tổng toàn bộ")).toBeInTheDocument();
  });

  it("focus bằng bàn phím mở popover", () => {
    render(
      <V2SubtotalSummaryCell variant="qty" pageValue={1} totalValue={2} />,
    );
    fireEvent.focus(trigger());
    expect(screen.getByText("Tổng toàn bộ")).toBeInTheDocument();
  });

  it("Esc đóng popover kể cả khi trigger đang focus", () => {
    render(
      <V2SubtotalSummaryCell variant="qty" pageValue={1} totalValue={2} />,
    );
    fireEvent.focus(trigger());
    expect(screen.getByText("Tổng toàn bộ")).toBeInTheDocument();
    fireEvent.keyDown(trigger(), { key: "Escape" });
    expect(screen.queryByText("Tổng toàn bộ")).toBeNull();
  });

  it("rê chuột qua rồi rời đi: đóng hẳn, không cướp focus và không tự mở lại", () => {
    vi.useFakeTimers();
    render(
      <>
        <input aria-label="ô khác" />
        <V2SubtotalSummaryCell variant="qty" pageValue={1} totalValue={2} />
      </>,
    );
    const other = screen.getByLabelText("ô khác");
    act(() => other.focus());
    const onTriggerFocus = vi.fn();
    trigger().addEventListener("focus", onTriggerFocus);

    fireEvent.pointerEnter(trigger());
    act(() => vi.advanceTimersByTime(OPEN_DELAY_MS));
    expect(screen.getByText("Tổng toàn bộ")).toBeInTheDocument();
    expect(other).toHaveFocus();

    fireEvent.pointerLeave(trigger());
    act(() => vi.advanceTimersByTime(CLOSE_DELAY_MS));
    expect(screen.queryByText("Tổng toàn bộ")).toBeNull();

    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByText("Tổng toàn bộ")).toBeNull();
    expect(onTriggerFocus).not.toHaveBeenCalled();
    expect(other).toHaveFocus();
  });

  it("Esc đóng popover đang mở bằng hover khi focus ở nơi khác", () => {
    vi.useFakeTimers();
    render(
      <V2SubtotalSummaryCell variant="qty" pageValue={1} totalValue={2} />,
    );
    fireEvent.pointerEnter(trigger());
    act(() => vi.advanceTimersByTime(OPEN_DELAY_MS));
    expect(screen.getByText("Tổng toàn bộ")).toBeInTheDocument();
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(screen.queryByText("Tổng toàn bộ")).toBeNull();
  });

  it("nhiều trang: hiện trang x/y, lũy kế và tổng toàn bộ", () => {
    render(
      <V2SubtotalSummaryCell
        variant="count"
        pageValue={20}
        totalValue={100}
        page={2}
        totalPages={5}
        cumulativeValue={40}
      />,
    );
    fireEvent.click(trigger());
    expect(screen.getByText("Trang 2/5")).toBeInTheDocument();
    expect(screen.getByText("Lũy kế (T1 → T2)")).toBeInTheDocument();
    expect(screen.getByText("Tổng toàn bộ (5 trang)")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "40",
    );
  });

  it("popover rộng 320px, nhãn co được còn giá trị không xuống dòng", () => {
    render(
      <V2SubtotalSummaryCell
        variant="amount"
        pageValue={96000000}
        totalValue={1290000000}
        page={1}
        totalPages={12}
      />,
    );
    fireEvent.click(trigger());
    const dialog = document.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialog.className).toContain("w-[320px]");
    const label = screen.getByText("Tổng toàn bộ (12 trang)");
    expect(label).toHaveClass("truncate", "min-w-0");
    expect(screen.getByText("1.290.000.000 đ")).toHaveClass(
      "shrink-0",
      "whitespace-nowrap",
    );
  });
});

describe("V2SubtotalSummaryCell: số thứ hai", () => {
  const secondary = { label: "Còn", pageValue: 400, totalValue: null };

  it("hiện dưới số chính, khác 0 thì tô màu cảnh báo", () => {
    render(
      <V2SubtotalSummaryCell
        variant="amount"
        pageValue={1000}
        totalValue={3000}
        secondary={secondary}
      />,
    );
    expect(screen.getByText(/^Còn 400/)).toHaveClass("text-warning");
  });

  it("chế độ tổng dùng tổng toàn bộ; API không tính được thì gạch ngang", () => {
    render(
      <V2SubtotalSummaryCell
        variant="amount"
        pageValue={1000}
        totalValue={3000}
        displayMode="total"
        secondary={secondary}
      />,
    );
    expect(screen.getByText("Còn —")).toHaveClass("text-muted-fg");
  });
});
