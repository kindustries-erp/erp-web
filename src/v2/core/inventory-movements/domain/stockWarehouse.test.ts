import { describe, expect, it } from "vitest";
import {
  selectableWarehouses,
  toStockWarehouseForm,
  toStockWarehousePayload,
  validateStockWarehouseForm,
  type StockWarehouse,
} from "./stockWarehouse";

const row = (patch: Partial<StockWarehouse> = {}): StockWarehouse => ({
  id: "w1",
  branchId: "b1",
  branchName: "Phú Quốc",
  code: "KC",
  name: "Kho chính",
  purpose: "MAIN",
  isDefault: true,
  isActive: true,
  note: null,
  itemCount: 0,
  qtyOnHand: 0,
  ...patch,
});

describe("stockWarehouse", () => {
  it("chỉ cho chọn kho đang dùng, đúng chi nhánh, trừ kho hàng đang chuyển", () => {
    const rows = [
      row(),
      row({ id: "w2", purpose: "TRANSIT" }),
      row({ id: "w3", isActive: false }),
      row({ id: "w4", branchId: "b2" }),
    ];
    expect(selectableWarehouses(rows).map((r) => r.id)).toEqual(["w1", "w4"]);
    expect(selectableWarehouses(rows, "b2").map((r) => r.id)).toEqual(["w4"]);
  });

  it("kiểm chi nhánh, mã và tên trước khi lưu", () => {
    const form = toStockWarehouseForm(null);
    expect(validateStockWarehouseForm(form)).toBe("branchId");
    const branch = { ...form, branchId: "b1" };
    expect(validateStockWarehouseForm({ ...branch, code: "kho 1" })).toBe(
      "code",
    );
    expect(validateStockWarehouseForm({ ...branch, code: "KX" })).toBe("name");
    expect(
      validateStockWarehouseForm({ ...branch, code: "KX", name: "Xưởng" }),
    ).toBeNull();
  });

  it("chỉ gửi chi nhánh khi tạo, và chỉ kho chính làm kho mặc định", () => {
    const form = toStockWarehouseForm(row());
    expect(toStockWarehousePayload(form, false)).not.toHaveProperty("branchId");
    expect(toStockWarehousePayload(form, true).branchId).toBe("b1");
    expect(
      toStockWarehousePayload({ ...form, purpose: "DEFECT" }, false).isDefault,
    ).toBe(false);
  });
});
