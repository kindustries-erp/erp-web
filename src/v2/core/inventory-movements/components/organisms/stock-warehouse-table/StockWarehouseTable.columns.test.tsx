import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { stockWarehouseFixtures } from "../../../stockWarehouse.fixture";
import { buildStockWarehouseColumns } from "./StockWarehouseTable.columns";

const t = (key: string, fallback?: string) => fallback ?? key;
const cell = (key: string, index: number) => {
  const column = buildStockWarehouseColumns(t, vi.fn()).find(
    (c) => c.key === key,
  );
  return render(<>{column!.cell!(stockWarehouseFixtures[index], index)}</>);
};

describe("buildStockWarehouseColumns", () => {
  it("đánh dấu kho mặc định và tên mục đích", () => {
    cell("name", 0);
    expect(screen.getByText("Mặc định")).toBeTruthy();
    cell("purpose", 1);
    expect(screen.getByText("Kho xưởng")).toBeTruthy();
  });

  it("kho hàng đang chuyển không mở sửa được", () => {
    const { container } = cell("code", 3);
    const system = container.querySelectorAll("button").length;
    const { container: normal } = cell("code", 0);
    expect(normal.querySelectorAll("button").length).toBeGreaterThan(system);
  });
});
