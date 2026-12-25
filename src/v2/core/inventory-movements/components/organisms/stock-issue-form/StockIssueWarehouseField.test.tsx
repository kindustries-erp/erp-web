import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { V2ErpResource } from "@/v2/shared/types/v2-rbac";
import { createInventoryMovementsKeys } from "../../../api/inventoryMovementsKeys";
import { stockWarehouseApiFixture } from "../../../stockWarehouse.fixture";
import { StockIssueWarehouseField } from "./StockIssueWarehouseField";

describe("StockIssueWarehouseField", () => {
  it("để trống thì nhắc thứ tự lấy kho, chọn thì trả bản ghi kho", async () => {
    const onChange = vi.fn();
    render(
      <QueryClientProvider client={new QueryClient()}>
        <StockIssueWarehouseField
          warehouses={{
            api: stockWarehouseApiFixture,
            tableId: "test-warehouses",
            permissionCollection: V2ErpResource.GARAGE_WAREHOUSES,
          }}
          keys={createInventoryMovementsKeys(["test"])}
          t={(key, fallback) => fallback ?? key}
          value=""
          viewing={false}
          branchId="b1"
          onChange={onChange}
        />
      </QueryClientProvider>,
    );
    expect(
      screen.getByText("Tự lấy kho xưởng, thiếu thì kho chính"),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("combobox", { name: "Kho xuất" }));
    fireEvent.click((await screen.findAllByText("Kho xưởng"))[0]);
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ id: "w-shop" }),
    );
  });
});
