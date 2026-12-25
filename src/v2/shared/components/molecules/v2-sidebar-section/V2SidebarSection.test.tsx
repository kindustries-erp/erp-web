import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { V2SidebarSection } from "./V2SidebarSection";

describe("V2SidebarSection Molecule", () => {
  it("render đúng tiêu đề in hoa và children", () => {
    render(
      <V2SidebarSection label="Bán hàng">
        <div>Item 1</div>
      </V2SidebarSection>,
    );

    expect(screen.getByText("Bán hàng")).toBeInTheDocument();
    expect(screen.getByText("Item 1")).toBeInTheDocument();
  });

  it("nhóm không tên: các mục cách đều như nhóm có tên", () => {
    render(
      <V2SidebarSection>
        <div>Trang chủ</div>
        <div>Quy trình</div>
      </V2SidebarSection>,
    );
    expect(screen.getByText("Trang chủ").parentElement).toHaveClass(
      "space-y-0.5",
    );
    expect(screen.getByText("Quy trình").parentElement).toHaveClass(
      "space-y-0.5",
    );
  });

  it("cho phép click thu gọn/mở rộng section", () => {
    render(
      <V2SidebarSection label="Mua hàng">
        <div>Item Mua Hàng</div>
      </V2SidebarSection>,
    );

    const header = screen.getByTestId("v2-sidebar-section-header");
    fireEvent.click(header);
    const body = screen.getByTestId("v2-sidebar-section-body");
    expect(body).toHaveStyle({ gridTemplateRows: "0fr" });
  });

  describe("có onLabelClick", () => {
    const setup = () => {
      const onLabelClick = vi.fn();
      const onToggle = vi.fn();
      render(
        <V2SidebarSection
          label="KẾ TOÁN"
          onLabelClick={onLabelClick}
          onToggle={onToggle}
        >
          <div>Hóa đơn</div>
        </V2SidebarSection>,
      );
      return { onLabelClick, onToggle };
    };

    it("bấm tên nhóm mở trang quy trình, không thu gọn nhóm", () => {
      const { onLabelClick, onToggle } = setup();
      fireEvent.click(
        screen.getByRole("button", { name: "Mở quy trình KẾ TOÁN" }),
      );
      expect(onLabelClick).toHaveBeenCalledTimes(1);
      expect(onToggle).not.toHaveBeenCalled();
      expect(screen.getByTestId("v2-sidebar-section-body")).toHaveStyle({
        gridTemplateRows: "1fr",
      });
    });

    it("bấm mũi tên thu gọn rồi mở lại nhóm, không mở trang", () => {
      const { onLabelClick, onToggle } = setup();
      const arrow = screen.getByRole("button", {
        name: "Mở hoặc thu gọn KẾ TOÁN",
      });
      expect(arrow).toHaveAttribute("aria-expanded", "true");
      fireEvent.click(arrow);
      expect(arrow).toHaveAttribute("aria-expanded", "false");
      expect(screen.getByTestId("v2-sidebar-section-body")).toHaveStyle({
        gridTemplateRows: "0fr",
      });
      fireEvent.click(arrow);
      expect(arrow).toHaveAttribute("aria-expanded", "true");
      expect(onToggle).toHaveBeenCalledTimes(2);
      expect(onLabelClick).not.toHaveBeenCalled();
    });

    it("hai nút đều nhận tiêu điểm bằng bàn phím", () => {
      setup();
      for (const button of screen.getAllByRole("button")) {
        expect(button.tagName).toBe("BUTTON");
        expect(button).not.toHaveAttribute("tabindex", "-1");
      }
    });

    it("sidebar thu nhỏ thì ẩn cả dòng tiêu đề", () => {
      render(
        <V2SidebarSection label="Kho" isCollapsed onLabelClick={vi.fn()}>
          <div>Tồn kho</div>
        </V2SidebarSection>,
      );
      expect(screen.queryByRole("button", { name: /Kho/ })).toBeNull();
    });
  });
});
