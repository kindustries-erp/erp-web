import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { createInventoryMovementsKeys } from "../../../api/inventoryMovementsKeys";
import type { StockWarehouseApi } from "../../../domain/stockWarehouse";
import { stockWarehouseApiFixture } from "../../../stockWarehouse.fixture";
import { StockItemWarehouses } from "./StockItemWarehouses";

const renderBlock = (api: StockWarehouseApi) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <StockItemWarehouses
        api={api}
        keys={createInventoryMovementsKeys(["test"])}
        itemCode="PT-001"
      />
    </QueryClientProvider>,
  );

describe("StockItemWarehouses", () => {
  it("hiện số lượng từng kho kèm phần có hóa đơn", async () => {
    renderBlock(stockWarehouseApiFixture);
    expect(await screen.findByText("Kho chính · Phú Quốc")).toBeTruthy();
    expect(screen.getByText("8 (5 có hóa đơn)")).toBeTruthy();
  });

  it("hết hàng thì nói rõ", async () => {
    renderBlock({ ...stockWarehouseApiFixture, ofItem: async () => [] });
    expect(await screen.findByText("Không còn hàng ở kho nào")).toBeTruthy();
  });
});
