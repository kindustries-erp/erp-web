import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import { V2UniversalSearchModal } from "./V2UniversalSearchModal";
import type { V2SearchItem } from "./V2UniversalSearchModal.type";

const groupedItems: V2SearchItem[] = [
  {
    id: "sales-orders__2",
    title: "Đơn bán hàng #2",
    instanceId: "sales-orders__2",
    section: "open-tab",
    isActive: true,
    isPinned: false,
  },
  {
    id: "dashboard",
    title: "Tổng quan",
    instanceId: "dashboard",
    section: "open-tab",
    isActive: false,
    isPinned: true,
  },
  {
    id: "customers",
    title: "Khách hàng",
    category: "BÁN HÀNG",
    section: "menu",
  },
];

describe("V2UniversalSearchModal nhóm tab đang mở", () => {
  beforeEach(() => {
    act(() => {
      useV2LocaleStore.getState().setLocale("vi");
    });
  });

  it("hiển thị tiêu đề nhóm 'Tab đang mở' và 'Menu'", () => {
    render(
      <V2UniversalSearchModal
        open={true}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        items={groupedItems}
      />,
    );

    expect(screen.getByTestId("search-group-open-tab")).toHaveTextContent(
      "Tab đang mở",
    );
    expect(screen.getByTestId("search-group-menu")).toHaveTextContent("Menu");
  });

  it("đánh dấu tab đang xem bằng nhãn 'Đang xem' và tab khác bằng 'Đang mở'", () => {
    render(
      <V2UniversalSearchModal
        open={true}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        items={groupedItems}
      />,
    );

    expect(screen.getByText("Đang xem")).toBeInTheDocument();
    expect(screen.getByText("Đang mở")).toBeInTheDocument();
  });

  it("gắn icon Eye cho tab đang xem và Layers cho tab đang mở", () => {
    render(
      <V2UniversalSearchModal
        open={true}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        items={groupedItems}
      />,
    );

    const statuses = screen.getAllByTestId("search-open-tab-status");
    expect(statuses).toHaveLength(2);
    expect(statuses[0].querySelector("svg")).not.toBeNull();
    expect(statuses[0]).toHaveTextContent("Đang xem");
    expect(statuses[0].className).toContain("text-primary");
    expect(statuses[1].querySelector("svg")).not.toBeNull();
    expect(statuses[1]).toHaveTextContent("Đang mở");
    expect(statuses[1].className).toContain("text-muted-fg");
  });

  it("Enter chọn tab đầu danh sách và trả về section open-tab", () => {
    const onSelect = vi.fn();
    render(
      <V2UniversalSearchModal
        open={true}
        onClose={vi.fn()}
        onSelect={onSelect}
        items={groupedItems}
      />,
    );

    const input = screen.getByPlaceholderText("Tìm kiếm menu, tác vụ...");
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0][0]).toMatchObject({
      section: "open-tab",
      instanceId: "sales-orders__2",
    });
  });

  it("mũi tên xuống đi qua nhóm tab sang mục menu", () => {
    const onSelect = vi.fn();
    render(
      <V2UniversalSearchModal
        open={true}
        onClose={vi.fn()}
        onSelect={onSelect}
        items={groupedItems}
      />,
    );

    const input = screen.getByPlaceholderText("Tìm kiếm menu, tác vụ...");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onSelect.mock.calls[0][0]).toMatchObject({
      id: "customers",
      section: "menu",
    });
  });

  it("không hiển thị tiêu đề nhóm khi item không có section", () => {
    render(
      <V2UniversalSearchModal
        open={true}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        items={[{ id: "dashboard", title: "Tổng quan" }]}
      />,
    );

    expect(screen.queryByTestId("search-group-open-tab")).toBeNull();
    expect(screen.queryByTestId("search-group-menu")).toBeNull();
  });

  it("gõ không dấu tìm ra câu Tôi muốn theo từ khóa, chọn thì trả đúng mục", () => {
    const onSelect = vi.fn();
    const intent: V2SearchItem = {
      id: "intent:accounting:payment-request",
      title: "Tạo đề nghị mua hàng, dịch vụ để sếp duyệt",
      category: "Kế toán",
      keywords: ["đề nghị thanh toán"],
      section: "intent",
      processGroup: "accounting",
      intentId: "payment-request",
    };
    render(
      <V2UniversalSearchModal
        open={true}
        onClose={vi.fn()}
        onSelect={onSelect}
        items={[...groupedItems, intent]}
      />,
    );

    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "de nghi thanh toan" },
    });
    expect(screen.getByTestId("search-group-intent")).toHaveTextContent(
      "Tôi muốn…",
    );
    expect(screen.queryByTestId("search-group-menu")).toBeNull();
    fireEvent.click(screen.getByText(intent.title));
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({
        processGroup: "accounting",
        intentId: "payment-request",
      }),
    );
  });
});
