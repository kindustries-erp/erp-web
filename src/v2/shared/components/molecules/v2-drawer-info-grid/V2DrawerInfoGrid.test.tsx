import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { V2DrawerInfoGrid } from "./V2DrawerInfoGrid";

describe("V2DrawerInfoGrid", () => {
  it("hiện nhãn và giá trị, bỏ ô bị ẩn", () => {
    render(
      <V2DrawerInfoGrid
        rows={[
          { key: "date", label: "Ngày đơn", value: "25/12/2026" },
          { key: "node", label: "Trạng thái", value: <b>Nháp</b> },
          { key: "off", label: "Ẩn", value: "x", hidden: true },
        ]}
      />,
    );
    expect(screen.getByText("Ngày đơn")).toBeDefined();
    expect(screen.getByText("25/12/2026")).toBeDefined();
    expect(screen.getByText("Nháp")).toBeDefined();
    expect(screen.queryByText("Ẩn")).toBeNull();
  });

  it("chỉ ô copyable mới có nút sao chép", () => {
    render(
      <V2DrawerInfoGrid
        rows={[
          { key: "no", label: "Số phiếu", value: "GGR-1", copyable: true },
          { key: "note", label: "Ghi chú", value: "Giao sáng" },
        ]}
      />,
    );
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("giữ độ rộng riêng của từng ô", () => {
    render(
      <V2DrawerInfoGrid
        rows={[
          { key: "n", label: "Ghi chú", value: "—", className: "col-span-2" },
        ]}
      />,
    );
    expect(
      screen.getByTestId("drawer-info-grid").firstElementChild?.className,
    ).toContain("col-span-2");
  });
});
