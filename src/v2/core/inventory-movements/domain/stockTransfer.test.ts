import { describe, expect, it } from "vitest";
import {
  canCancelStockTransfer,
  canEditStockTransfer,
  emptyStockTransferForm,
  isCrossBranchTransfer,
  nextStockTransferStep,
  toStockTransferPayload,
  validateStockTransferForm,
} from "./stockTransfer";

const line = {
  clientKey: "l1",
  itemCode: " PT-1 ",
  itemName: "Má phanh",
  unit: "",
  qty: "2",
  notes: "",
};
const form = {
  ...emptyStockTransferForm("2026-12-25"),
  branchId: "b1",
  toBranchId: "b2",
  fromWarehouseId: "w1",
  toWarehouseId: "w2",
  lines: [line],
};

describe("stockTransfer", () => {
  it("báo lỗi đầu tiên theo thứ tự trên form", () => {
    const empty = emptyStockTransferForm("2026-12-25");
    expect(validateStockTransferForm({ ...empty, voucherDate: "" })).toBe(
      "voucherDate",
    );
    expect(validateStockTransferForm(empty)).toBe("fromWarehouseId");
    expect(validateStockTransferForm({ ...form, toWarehouseId: "" })).toBe(
      "toWarehouseId",
    );
    expect(validateStockTransferForm({ ...form, toWarehouseId: "w1" })).toBe(
      "sameWarehouse",
    );
    expect(
      validateStockTransferForm({ ...form, lines: [{ ...line, qty: "0" }] }),
    ).toBe("qty");
    expect(validateStockTransferForm(form)).toBeNull();
  });

  it("payload mang chi nhánh của hai kho và dòng đã cắt khoảng trắng", () => {
    expect(toStockTransferPayload(form)).toMatchObject({
      branchId: "b1",
      toBranchId: "b2",
      lines: [{ itemCode: "PT-1", qty: 2, unit: undefined }],
    });
  });

  it("nhận ra phiếu khác chi nhánh", () => {
    expect(isCrossBranchTransfer(form)).toBe(true);
    expect(isCrossBranchTransfer({ ...form, toBranchId: "b1" })).toBe(false);
    expect(isCrossBranchTransfer({ ...form, toBranchId: "" })).toBe(false);
  });

  it.each([
    ["DRAFT", false, "post", true, false],
    ["DRAFT", true, "send", true, false],
    ["SENT", true, "receive", false, true],
    ["POSTED", true, null, false, true],
    ["CANCELLED", true, null, false, false],
  ] as const)(
    "%s, khác chi nhánh %s: bước kế tiếp là %s",
    (status, crossBranch, step, editable, cancellable) => {
      const transfer = { status, crossBranch };
      expect(nextStockTransferStep(transfer)).toBe(step);
      expect(canEditStockTransfer(transfer)).toBe(editable);
      expect(canCancelStockTransfer(transfer)).toBe(cancellable);
    },
  );
});
