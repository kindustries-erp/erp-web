import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import React from "react";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import { useV2FloatingCalculatorStore } from "@/v2/shared/stores/useV2FloatingCalculatorStore";
import { FX570_MINI_VIEW_INSTANCE_ID } from "@/v2/shared/utils/fx570Launcher";
import { V2Fx570CalculatorPanel } from "@/v2/shared/components/organisms/v2-fx570-calculator";
import { V2UniversalSearchModal } from "./V2UniversalSearchModal";
import type { V2SearchItem } from "./V2UniversalSearchModal.type";

const mockItems: V2SearchItem[] = [
  {
    id: "dashboard",
    title: "Tổng quan",
    category: "HỆ THỐNG",
  },
  {
    id: "sales-orders",
    title: "Đơn bán hàng",
    category: "BÁN HÀNG",
    group: "Bán hàng",
    keywords: ["SO", "don hang"],
  },
  {
    id: "customers",
    title: "Khách hàng",
    category: "BÁN HÀNG",
    group: "Bán hàng",
  },
];

describe("V2UniversalSearchModal Organism", () => {
  beforeEach(() => {
    act(() => {
      useV2LocaleStore.getState().setLocale("vi");
    });
  });

  it("không render khi open={false}", () => {
    render(
      <V2UniversalSearchModal
        open={false}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        items={mockItems}
      />,
    );
    expect(
      screen.queryByPlaceholderText("Tìm kiếm menu, tác vụ..."),
    ).toBeNull();
  });

  it("render ô input và toàn bộ items khi open={true}", () => {
    render(
      <V2UniversalSearchModal
        open={true}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        items={mockItems}
      />,
    );
    expect(
      screen.getByPlaceholderText("Tìm kiếm menu, tác vụ..."),
    ).toBeInTheDocument();
    expect(screen.getByText("Đơn bán hàng")).toBeInTheDocument();
    expect(screen.getByText("Khách hàng")).toBeInTheDocument();
  });

  it("lọc chính xác theo tiếng Việt không dấu", () => {
    render(
      <V2UniversalSearchModal
        open={true}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        items={mockItems}
      />,
    );
    const input = screen.getByPlaceholderText("Tìm kiếm menu, tác vụ...");
    fireEvent.change(input, { target: { value: "don ban hang" } });

    expect(screen.getByText("Đơn bán hàng")).toBeInTheDocument();
    expect(screen.queryByText("Khách hàng")).toBeNull();
  });

  it("lọc theo keywords phụ trợ", () => {
    render(
      <V2UniversalSearchModal
        open={true}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        items={mockItems}
      />,
    );
    const input = screen.getByPlaceholderText("Tìm kiếm menu, tác vụ...");
    fireEvent.change(input, { target: { value: "SO" } });

    expect(screen.getByText("Đơn bán hàng")).toBeInTheDocument();
    expect(screen.queryByText("Khách hàng")).toBeNull();
  });

  it("gọi onSelect khi click vào item", () => {
    const handleSelect = vi.fn();
    const handleClose = vi.fn();
    render(
      <V2UniversalSearchModal
        open={true}
        onClose={handleClose}
        onSelect={handleSelect}
        items={mockItems}
      />,
    );
    fireEvent.click(screen.getByText("Khách hàng"));
    expect(handleSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "customers", title: "Khách hàng" }),
    );
    expect(handleClose).toHaveBeenCalled();
  });

  it("hỗ trợ chọn bằng phím mũi tên và Enter", () => {
    const handleSelect = vi.fn();
    const handleClose = vi.fn();
    render(
      <V2UniversalSearchModal
        open={true}
        onClose={handleClose}
        onSelect={handleSelect}
        items={mockItems}
      />,
    );
    const input = screen.getByPlaceholderText("Tìm kiếm menu, tác vụ...");
    // Item 0 is dashboard. ArrowDown -> Item 1 (sales-orders)
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(handleSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "sales-orders", title: "Đơn bán hàng" }),
    );
    expect(handleClose).toHaveBeenCalled();
  });

  it("dùng popup theme token và text-foreground cho item active thay vì sidebar token", () => {
    render(
      <V2UniversalSearchModal
        open={true}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        items={mockItems}
      />,
    );
    const activeTitle = screen.getByText("Tổng quan");
    const activeRow = activeTitle.closest("[data-selected='true']");

    expect(activeRow).not.toBeNull();
    expect(activeRow?.className).toContain("--popup-bg-hover");
    expect(activeRow?.className).toContain("text-foreground");
    expect(activeRow?.className).not.toContain("--sidebar-active");
    expect(activeTitle.className).toContain("text-foreground");
    expect(activeTitle.className).not.toContain("--sidebar-active-fg");
  });

  it("hiển thị kết quả Calculator khi nhập biểu thức và sao chép khi nhấn Enter", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: { writeText },
    });

    const handleSelect = vi.fn();
    const handleClose = vi.fn();
    render(
      <V2UniversalSearchModal
        open={true}
        onClose={handleClose}
        onSelect={handleSelect}
        items={mockItems}
      />,
    );

    const input = screen.getByPlaceholderText("Tìm kiếm menu, tác vụ...");
    fireEvent.change(input, { target: { value: "150000 * 1.1" } });

    expect(screen.getByTestId("search-group-calculator")).toBeInTheDocument();
    expect(screen.getByTestId("search-calculator-result")).toHaveTextContent(
      "= 165.000",
    );
    expect(screen.getByTestId("search-calculator-copy")).toHaveTextContent(
      "Sao chép",
    );

    await act(async () => {
      fireEvent.keyDown(input, { key: "Enter" });
    });
    expect(writeText).toHaveBeenCalledWith("165000");
    expect(screen.getByTestId("search-calculator-copy")).toHaveTextContent(
      "Đã sao chép",
    );
    expect(handleSelect).not.toHaveBeenCalled();
    expect(handleClose).not.toHaveBeenCalled();
  });

  it("mở máy tính fx-570ES nổi từ nút hoặc Ctrl+Enter và giữ nguyên biểu thức", () => {
    useV2MiniViewStore.getState().resetMiniViews();
    useV2FloatingCalculatorStore.getState().resetStore();

    const handleClose = vi.fn();
    render(
      <V2UniversalSearchModal
        open={true}
        onClose={handleClose}
        onSelect={vi.fn()}
        items={mockItems}
      />,
    );

    const input = screen.getByPlaceholderText("Tìm kiếm menu, tác vụ...");
    fireEvent.change(input, { target: { value: "sin(30) + 1" } });

    expect(screen.getByTestId("search-calculator-result")).toHaveTextContent(
      "= 1,5",
    );
    fireEvent.click(screen.getByTestId("search-calculator-open-fx570"));

    expect(handleClose).toHaveBeenCalledTimes(1);
    expect(
      useV2MiniViewStore.getState().entries[FX570_MINI_VIEW_INSTANCE_ID],
    ).toBeDefined();
    expect(useV2FloatingCalculatorStore.getState().expression).toBe(
      "sin(30) + 1",
    );
  });

  it("gợi ý mở máy tính fx-570ES khi tìm theo từ khóa fx570", () => {
    useV2MiniViewStore.getState().resetMiniViews();
    const handleClose = vi.fn();
    render(
      <V2UniversalSearchModal
        open={true}
        onClose={handleClose}
        onSelect={vi.fn()}
        items={mockItems}
      />,
    );

    const input = screen.getByPlaceholderText("Tìm kiếm menu, tác vụ...");
    fireEvent.change(input, { target: { value: "fx570" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(handleClose).toHaveBeenCalledTimes(1);
    expect(
      useV2MiniViewStore.getState().entries[FX570_MINI_VIEW_INSTANCE_ID]
        ?.docType,
    ).toBe("calculator");
  });

  it("không khóa pointer-events hay giật focus khi mở và nhập liệu trên fx-570ES từ Ctrl+K", () => {
    vi.useFakeTimers();
    useV2MiniViewStore.getState().resetMiniViews();
    useV2FloatingCalculatorStore.getState().resetStore();

    const Host = () => {
      const [open, setOpen] = React.useState(true);
      const hasCalc = Boolean(
        useV2MiniViewStore((s) => s.entries[FX570_MINI_VIEW_INSTANCE_ID]),
      );
      return (
        <>
          <V2UniversalSearchModal
            open={open}
            onClose={() => setOpen(false)}
            onSelect={vi.fn()}
            items={mockItems}
          />
          {hasCalc && <V2Fx570CalculatorPanel />}
        </>
      );
    };

    render(<Host />);
    expect(document.body.style.pointerEvents).not.toBe("none");

    const searchInput = screen.getByPlaceholderText("Tìm kiếm menu, tác vụ...");
    fireEvent.change(searchInput, { target: { value: "fx570" } });
    fireEvent.keyDown(searchInput, { key: "Enter" });

    act(() => {
      vi.advanceTimersByTime(120);
    });

    const calcInput = screen.getByTestId(
      "fx570-expression-input",
    ) as HTMLTextAreaElement;
    expect(document.activeElement).toBe(calcInput);
    expect(document.body.style.pointerEvents).not.toBe("none");

    fireEvent.pointerDown(calcInput);
    fireEvent.focus(calcInput);
    fireEvent.change(calcInput, {
      target: { value: "1500000", selectionStart: 7 },
    });
    expect(document.activeElement).toBe(calcInput);
    expect(calcInput.value).toBe("1.500.000");

    vi.useRealTimers();
  });
});
