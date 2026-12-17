import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { DrawerHeader } from "./DrawerHeader";

describe("V2 DrawerHeader Molecule", () => {
  it("renders title, subtitle, icon, and titleExtra properly", () => {
    render(
      <DrawerHeader
        title="Hóa Đơn #HD-001"
        subtitle="Chi tiết hóa đơn mua hàng"
        icon={<span data-testid="test-icon">icon</span>}
        titleExtra={<span data-testid="status-badge">Đã duyệt</span>}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText("Hóa Đơn #HD-001")).toBeInTheDocument();
    expect(screen.getByText("Chi tiết hóa đơn mua hàng")).toBeInTheDocument();
    expect(screen.getByTestId("test-icon")).toBeInTheDocument();
    expect(screen.getByTestId("status-badge")).toBeInTheDocument();
  });

  it("calls onClose when close button is clicked", () => {
    const handleClose = vi.fn();
    render(<DrawerHeader title="Drawer" onClose={handleClose} />);

    const closeBtn = screen.getByRole("button", {
      name: /Close drawer|Đóng/i,
    });
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("renders Edit button and triggers onToggleEdit when isEditing=false", () => {
    const handleEdit = vi.fn();
    const { rerender } = render(
      <DrawerHeader
        title="Drawer"
        onClose={vi.fn()}
        onToggleEdit={handleEdit}
        isEditing={false}
      />,
    );

    const editBtn = screen.getByRole("button", {
      name: "Chuyển sang chế độ chỉnh sửa",
    });
    expect(editBtn).toBeInTheDocument();
    fireEvent.click(editBtn);
    expect(handleEdit).toHaveBeenCalledTimes(1);

    // When isEditing is true, edit button should not be displayed
    rerender(
      <DrawerHeader
        title="Drawer"
        onClose={vi.fn()}
        onToggleEdit={handleEdit}
        isEditing={true}
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Chuyển sang chế độ chỉnh sửa" }),
    ).not.toBeInTheDocument();
  });

  it("renders Back-to-View button and triggers onCancelEdit when isEditing=true", () => {
    const handleCancelEdit = vi.fn();
    render(
      <DrawerHeader
        title="Drawer"
        onClose={vi.fn()}
        onToggleEdit={vi.fn()}
        onCancelEdit={handleCancelEdit}
        isEditing={true}
      />,
    );

    const backBtn = screen.getByRole("button", {
      name: "Quay lại chế độ xem",
    });
    expect(backBtn).toBeInTheDocument();
    expect(screen.getByTestId("v2-drawer-header-divider")).toBeInTheDocument();
    fireEvent.click(backBtn);
    expect(handleCancelEdit).toHaveBeenCalledTimes(1);
  });

  it("toggles fullscreen button when enableFullscreen is true", () => {
    const handleFullscreen = vi.fn();
    const { rerender } = render(
      <DrawerHeader
        title="Drawer"
        onClose={vi.fn()}
        enableFullscreen={true}
        isFullscreen={false}
        onToggleFullscreen={handleFullscreen}
      />,
    );

    const fullBtn = screen.getByRole("button", { name: "Toàn màn hình" });
    fireEvent.click(fullBtn);
    expect(handleFullscreen).toHaveBeenCalledTimes(1);

    rerender(
      <DrawerHeader
        title="Drawer"
        onClose={vi.fn()}
        enableFullscreen={true}
        isFullscreen={true}
        onToggleFullscreen={handleFullscreen}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Thu nhỏ màn hình" }),
    ).toBeInTheDocument();
  });

  it("toggles right panel button when collapsibleRightPanel is true", () => {
    const handleToggleRightPanel = vi.fn();
    const { rerender } = render(
      <DrawerHeader
        title="Drawer"
        onClose={vi.fn()}
        collapsibleRightPanel={true}
        isRightPanelCollapsed={false}
        onToggleRightPanel={handleToggleRightPanel}
      />,
    );

    const collapseBtn = screen.getByRole("button", {
      name: "Thu gọn cột thông tin phải",
    });
    fireEvent.click(collapseBtn);
    expect(handleToggleRightPanel).toHaveBeenCalledTimes(1);

    rerender(
      <DrawerHeader
        title="Drawer"
        onClose={vi.fn()}
        collapsibleRightPanel={true}
        isRightPanelCollapsed={true}
        onToggleRightPanel={handleToggleRightPanel}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Mở rộng cột thông tin phải" }),
    ).toBeInTheDocument();
  });

  it("renders divider bar when onToggleEdit is present and isEditing=false", () => {
    const { rerender } = render(
      <DrawerHeader
        title="Drawer"
        onClose={vi.fn()}
        onToggleEdit={vi.fn()}
        isEditing={false}
      />,
    );

    expect(screen.getByTestId("v2-drawer-header-divider")).toBeInTheDocument();

    rerender(
      <DrawerHeader
        title="Drawer"
        onClose={vi.fn()}
        onToggleEdit={vi.fn()}
        isEditing={true}
      />,
    );
    expect(
      screen.queryByTestId("v2-drawer-header-divider"),
    ).not.toBeInTheDocument();
  });

  it("render headerNav cùng hàng header (vùng md+), không có thì không render", () => {
    const { rerender } = render(
      <DrawerHeader
        title="Phiếu"
        headerNav={<span data-testid="header-nav-item">Mục 1</span>}
        onClose={vi.fn()}
      />,
    );
    expect(screen.getByTestId("header-nav-item")).toBeInTheDocument();
    expect(screen.getByTestId("v2-drawer-header-nav")).toBeInTheDocument();

    rerender(<DrawerHeader title="Phiếu" onClose={vi.fn()} />);
    expect(
      screen.queryByTestId("v2-drawer-header-nav"),
    ).not.toBeInTheDocument();
  });

  it("giữ title, titleExtra và headerNav trên cùng 1 hàng (flex-nowrap)", () => {
    render(
      <DrawerHeader
        title="Sổ báo giá: PDV-01"
        titleExtra={<span data-testid="status-badge">Đã hoàn thành</span>}
        headerNav={<span data-testid="header-nav-item">Bước 1</span>}
        onClose={vi.fn()}
      />,
    );
    const titleRow = screen.getByTestId("v2-drawer-header-title-row");
    expect(titleRow.className).toContain("flex-nowrap");
    expect(titleRow.className).not.toContain("flex-wrap");
  });

  it("giữ chiều cao 44px (min-h-[44px] py-1.5) bất kể có headerNav hay không", () => {
    const { container, rerender } = render(
      <DrawerHeader
        title="Phiếu"
        headerNav={<span>Mục 1</span>}
        onClose={vi.fn()}
      />,
    );
    const bar = container.firstElementChild as HTMLElement;
    expect(bar.className.split(" ")).toContain("min-h-[44px]");
    expect(bar.className.split(" ")).toContain("py-1.5");

    rerender(<DrawerHeader title="Phiếu" onClose={vi.fn()} />);
    expect((container.firstElementChild as HTMLElement).className).toContain(
      "min-h-[44px]",
    );
    expect((container.firstElementChild as HTMLElement).className).toContain(
      "py-1.5",
    );
  });

  it("nút Chỉnh sửa cao h-7 như các nút header khác", () => {
    render(
      <DrawerHeader title="T" onClose={() => {}} onToggleEdit={() => {}} />,
    );
    const button = screen.getByRole("button", {
      name: "Chuyển sang chế độ chỉnh sửa",
    });
    expect(button.className).toContain("h-7");
    expect(button.className).not.toContain("h-9");
  });

  it("renders Pin and Minimize buttons and triggers callbacks", () => {
    const onTogglePin = vi.fn();
    const onMinimize = vi.fn();
    const { rerender } = render(
      <DrawerHeader
        title="Phiếu"
        onClose={vi.fn()}
        enablePin={true}
        isPinned={false}
        onTogglePin={onTogglePin}
        enableMinimize={true}
        onMinimize={onMinimize}
      />,
    );

    const pinBtn = screen.getByRole("button", {
      name: "Ghim ngăn kéo (vừa xem vừa thao tác trang)",
    });
    expect(pinBtn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(pinBtn);
    expect(onTogglePin).toHaveBeenCalledTimes(1);

    const minimizeBtn = screen.getByRole("button", {
      name: "Thu nhỏ vào góc dưới phải",
    });
    fireEvent.click(minimizeBtn);
    expect(onMinimize).toHaveBeenCalledTimes(1);

    rerender(
      <DrawerHeader
        title="Phiếu"
        onClose={vi.fn()}
        enablePin={true}
        isPinned={true}
        onTogglePin={onTogglePin}
      />,
    );
    const unpinBtn = screen.getByRole("button", {
      name: "Bỏ ghim ngăn kéo",
    });
    expect(unpinBtn).toHaveAttribute("aria-pressed", "true");
  });
});
