import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createInventoryMovementsKeys } from "../../../api/inventoryMovementsKeys";
import { stockWarehouseApiFixture } from "../../../stockWarehouse.fixture";
import {
  StockWarehouseSelect,
  type StockWarehouseSelectProps,
} from "./StockWarehouseSelect";

const renderSelect = (props: Partial<StockWarehouseSelectProps> = {}) => {
  const onChange = vi.fn();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <StockWarehouseSelect
        api={stockWarehouseApiFixture}
        keys={createInventoryMovementsKeys(["test"])}
        value=""
        label="Kho"
        onChange={onChange}
        {...props}
      />
    </QueryClientProvider>,
  );
  return onChange;
};

describe("StockWarehouseSelect", () => {
  it("chọn kho thì trả cả bản ghi kho để form biết chi nhánh", async () => {
    const onChange = renderSelect();
    fireEvent.click(screen.getByRole("combobox", { name: "Kho" }));
    fireEvent.click(await screen.findByText("Kho xưởng · Phú Quốc"));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ id: "w-shop", branchId: "b1" }),
    );
    expect(screen.queryByText("Hàng đang chuyển · Đào Trí")).toBeNull();
  });

  it("lọc theo chi nhánh thì bỏ tên chi nhánh ở nhãn", async () => {
    renderSelect({ branchId: "b1" });
    fireEvent.click(screen.getByRole("combobox", { name: "Kho" }));
    expect((await screen.findAllByText("Kho chính")).length).toBeTruthy();
    expect(screen.queryByText(/Đào Trí/)).toBeNull();
  });

  it("bộ lọc tồn hiện cả kho hàng đang chuyển", async () => {
    renderSelect({ includeAll: true });
    fireEvent.click(screen.getByRole("combobox", { name: "Kho" }));
    expect(await screen.findByText("Hàng đang chuyển · Đào Trí")).toBeTruthy();
  });

  it("chế độ xem hiện tên kho, chưa chọn thì hiện câu mặc định", async () => {
    renderSelect({ viewing: true, value: "w-main" });
    expect(await screen.findByText("Kho chính · Phú Quốc")).toBeTruthy();
    renderSelect({ viewing: true, placeholder: "Tự chọn kho" });
    expect(screen.getByText("Tự chọn kho")).toBeTruthy();
  });
});
