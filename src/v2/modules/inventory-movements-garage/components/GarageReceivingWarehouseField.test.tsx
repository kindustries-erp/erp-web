import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GarageReceivingWarehouseField } from "./GarageReceivingWarehouseField";

const { rows } = vi.hoisted(() => {
  const base = {
    branchId: "b1",
    branchName: "Phú Quốc",
    isActive: true,
    note: null,
    itemCount: 0,
    qtyOnHand: 0,
  };
  return {
    rows: [
      {
        ...base,
        id: "w1",
        code: "KC",
        name: "Kho chính",
        purpose: "MAIN",
        isDefault: true,
      },
      {
        ...base,
        id: "w2",
        code: "KX",
        name: "Kho xưởng",
        purpose: "WORKSHOP",
        isDefault: false,
      },
    ],
  };
});
vi.mock("../api/garageWarehouseApi", () => ({
  garageWarehouseApi: { list: async () => rows },
}));

describe("GarageReceivingWarehouseField", () => {
  it("mặc định vào kho chính, chọn kho khác thì trả id kho", async () => {
    const onChange = vi.fn();
    render(
      <QueryClientProvider client={new QueryClient()}>
        <GarageReceivingWarehouseField
          value=""
          branchId="b1"
          viewing={false}
          onChange={onChange}
        />
      </QueryClientProvider>,
    );
    expect(screen.getByText("Kho chính của chi nhánh")).toBeTruthy();
    fireEvent.click(screen.getByRole("combobox", { name: "Kho nhập" }));
    fireEvent.click((await screen.findAllByText("Kho xưởng"))[0]);
    expect(onChange).toHaveBeenCalledWith("w2");
  });
});
