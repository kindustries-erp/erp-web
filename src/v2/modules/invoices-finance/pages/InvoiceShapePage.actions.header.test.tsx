import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InvoiceHeaderActions } from "./InvoiceShapePage.actions.header";

const t = (_key: string, fallback?: string) => fallback ?? _key;

const setup = (
  over: Partial<React.ComponentProps<typeof InvoiceHeaderActions>> = {},
) => {
  const onOpen = vi.fn();
  const onBulkCategory = vi.fn();
  render(
    <InvoiceHeaderActions
      t={t}
      canUpdate
      selectedCount={0}
      onBulkCategory={onBulkCategory}
      onOpen={onOpen}
      {...over}
    />,
  );
  return { onOpen, onBulkCategory };
};

describe("InvoiceHeaderActions", () => {
  it("nút chính Đồng bộ mở drawer đồng bộ", () => {
    const { onOpen } = setup();
    fireEvent.click(screen.getByTestId("invoices-sync"));
    expect(onOpen).toHaveBeenCalledWith("sync");
  });

  it("menu có 2 nhóm Tra cứu / Thao tác và mở đúng drawer", () => {
    const { onOpen } = setup();
    fireEvent.click(screen.getByTestId("invoices-sync-menu"));
    expect(screen.getByText("Tra cứu")).toBeInTheDocument();
    expect(screen.getByText("Thao tác")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Xuất Excel"));
    expect(onOpen).toHaveBeenLastCalledWith("exportExcel");
    for (const [label, key] of [
      ["Xuất PDF", "exportFiles"],
      ["Đăng nhập Cổng Thuế", "portalLogin"],
      ["Đồng bộ & tải PDF gốc NCC", "originalPdf"],
      ["Ghép hóa đơn điều chỉnh", "matchAdjustments"],
    ]) {
      fireEvent.click(screen.getByTestId("invoices-sync-menu"));
      fireEvent.click(screen.getByText(label));
      expect(onOpen).toHaveBeenLastCalledWith(key);
    }
  });

  it("không có quyền sửa: chỉ còn menu Tra cứu, không có Đồng bộ và Phân loại", () => {
    setup({ canUpdate: false, selectedCount: 2 });
    expect(screen.queryByTestId("invoices-sync")).toBeNull();
    expect(screen.queryByText(/Phân loại/)).toBeNull();
    fireEvent.click(screen.getByTestId("invoices-actions-menu"));
    expect(screen.getByText("Xuất Excel")).toBeInTheDocument();
    expect(screen.queryByText("Đăng nhập Cổng Thuế")).toBeNull();
    expect(screen.queryByText("Ghép hóa đơn điều chỉnh")).toBeNull();
  });

  it("có dòng đang chọn thì hiện Phân loại (n)", () => {
    const { onBulkCategory } = setup({ selectedCount: 3 });
    fireEvent.click(screen.getByRole("button", { name: "Phân loại (3)" }));
    expect(onBulkCategory).toHaveBeenCalled();
  });

  it("có lượt đồng bộ đang chạy thì nút Đồng bộ có chấm báo, vẫn bấm mở drawer được", () => {
    const { onOpen } = setup({ syncRunning: true });
    expect(screen.getByTestId("invoices-sync-running")).toHaveAttribute(
      "title",
      "Đang có lượt đồng bộ chạy",
    );
    fireEvent.click(screen.getByTestId("invoices-sync"));
    expect(onOpen).toHaveBeenCalledWith("sync");
  });

  it("không có lượt chạy thì không có chấm báo", () => {
    setup();
    expect(screen.queryByTestId("invoices-sync-running")).toBeNull();
  });
});
