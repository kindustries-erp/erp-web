import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { GarageItemGroup } from "../../../domain/garageItemGroup";
import { buildGarageItemGroupColumns } from "./GarageItemGroupTable.columns";

const t = (_key: string, fallback?: string) => fallback ?? "";
const row: GarageItemGroup = {
  id: "g1",
  groupCode: "PT",
  groupName: "Phụ tùng",
  isActive: false,
  inventoryAccountId: "a1561",
  revenueAccountId: null,
  cogsAccountId: null,
};
const columns = buildGarageItemGroupColumns(
  t,
  (id) => (id === "a1561" ? "1561 — Hàng hóa" : "—"),
  vi.fn(),
);

describe("buildGarageItemGroupColumns", () => {
  it("giữ đúng thứ tự cột, không tự thêm cột số thứ tự", () => {
    expect(columns.map((column) => column.key)).toEqual([
      "groupCode",
      "groupName",
      "inventoryAccountId",
      "revenueAccountId",
      "cogsAccountId",
      "isActive",
    ]);
  });

  it("hiện nhãn tài khoản và trạng thái ngừng dùng", () => {
    render(
      <>
        {["inventoryAccountId", "isActive"].map((key) => (
          <div key={key}>
            {columns.find((column) => column.key === key)!.cell(row, 0)}
          </div>
        ))}
      </>,
    );
    expect(screen.getByText("1561 — Hàng hóa")).toBeInTheDocument();
    expect(screen.getByText("Ngừng dùng")).toBeInTheDocument();
  });
});
