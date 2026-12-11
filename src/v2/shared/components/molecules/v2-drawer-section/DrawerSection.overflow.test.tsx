import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import React from "react";
import { DrawerSection } from "./DrawerSection";

const body = () => screen.getByTestId("drawer-section-body");
const wrapper = () => screen.getByTestId("drawer-section-body-wrapper");
const toggle = () =>
  fireEvent.click(screen.getByTestId("drawer-section-toggle-btn"));

describe("DrawerSection: ô thả xuống không bị cắt", () => {
  afterEach(() => vi.useRealTimers());

  it("đang mở: thân không cắt nội dung, thẻ nổi lên khi có focus", () => {
    const { container } = render(
      <DrawerSection title="Thông tin">
        <input aria-label="ô" />
      </DrawerSection>,
    );
    expect(body()).toHaveClass("overflow-visible");
    expect(body()).not.toHaveClass("overflow-hidden");
    expect(container.firstChild).toHaveClass("relative", "focus-within:z-10");
  });

  it("thu gọn thì cắt; mở lại chỉ bỏ cắt khi hiệu ứng xong", () => {
    render(
      <DrawerSection title="Thông tin">
        <p>Nội dung</p>
      </DrawerSection>,
    );
    toggle();
    expect(body()).toHaveClass("overflow-hidden");
    toggle();
    expect(body()).toHaveClass("overflow-hidden");
    fireEvent.transitionEnd(wrapper());
    expect(body()).toHaveClass("overflow-visible");
  });

  it("không có transitionend (giảm chuyển động) thì tự bỏ cắt sau thời gian hiệu ứng", () => {
    vi.useFakeTimers();
    render(
      <DrawerSection title="Thông tin" defaultCollapsed>
        <p>Nội dung</p>
      </DrawerSection>,
    );
    expect(body()).toHaveClass("overflow-hidden");
    toggle();
    act(() => vi.advanceTimersByTime(400));
    expect(body()).toHaveClass("overflow-visible");
  });

  it("section vừa khung màn hình vẫn cuộn trong thân", () => {
    render(
      <DrawerSection title="Danh sách" fitViewportHeight>
        <p>Nội dung</p>
      </DrawerSection>,
    );
    expect(body()).toHaveClass("overflow-hidden", "overflow-y-auto");
    expect(body()).not.toHaveClass("overflow-visible");
  });

  it("khóa bề rộng cột grid và thân để bảng rộng bên trong tự cuộn ngang", () => {
    render(
      <DrawerSection title="Hạng mục">
        <div style={{ minWidth: 1200 }}>Bảng rộng</div>
      </DrawerSection>,
    );
    expect(wrapper()).toHaveClass("grid-cols-[minmax(0,1fr)]", "min-w-0");
    expect(body()).toHaveClass("min-w-0");
  });
});
