import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CalendarPendingFilesField } from "./CalendarPendingFilesField";
import "../../../calendarEvents.locale";

const makeFile = (name: string, size: number, type: string) => {
  const f = new File(["x".repeat(size)], name, { type });
  Object.defineProperty(f, "size", { value: size });
  return f;
};

describe("CalendarPendingFilesField", () => {
  it("hiển thị danh sách theo hàng kèm định dạng và dung lượng, hỗ trợ xem chi tiết và xóa", async () => {
    const onAdd = vi.fn();
    const onRemove = vi.fn();
    const files = [
      makeFile("bao-cao.pdf", 2048, "application/pdf"),
      makeFile(
        "tong-hop.xlsx",
        4096,
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ),
    ];

    render(
      <CalendarPendingFilesField
        files={files}
        onAdd={onAdd}
        onRemove={onRemove}
      />,
    );

    expect(screen.getByText("bao-cao.pdf")).toBeInTheDocument();
    expect(screen.getByText("PDF · 2.0 KB")).toBeInTheDocument();
    expect(screen.getByText("tong-hop.xlsx")).toBeInTheDocument();
    expect(screen.getByText("Excel (XLSX) · 4.0 KB")).toBeInTheDocument();

    const removeBtns = screen.getAllByRole("button", { name: "Xóa tệp" });
    fireEvent.click(removeBtns[1]);
    expect(onRemove).toHaveBeenCalledWith(1);

    fireEvent.click(screen.getByRole("button", { name: "Xóa tất cả" }));
    expect(onRemove).toHaveBeenCalledTimes(3);

    const detailBtns = screen.getAllByRole("button", { name: "Xem chi tiết" });
    fireEvent.click(detailBtns[0]);
    expect(
      (await screen.findAllByText("Chi tiết tệp đính kèm")).length,
    ).toBeGreaterThan(0);
  });
});
