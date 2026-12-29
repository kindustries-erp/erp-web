import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { DebtGroupRow } from "../../../domain/types/debtGroup.types";
import { buildDebtGroupRowActions } from "./debtGroupTable.rowActions";

const t = (key: string, fallback?: string) => fallback ?? key;

const row = {
  groupBy: "vehicle",
  groupKey: "plate:30A12345",
  groupLabel: "30A12345",
} as DebtGroupRow;

const handlers = () => ({
  openGroup: vi.fn(),
  createVoucher: vi.fn(),
});

describe("buildDebtGroupRowActions", () => {
  it("chỉ có nhóm TRA CỨU khi không có quyền tạo phiếu", () => {
    const h = handlers();
    const groups = buildDebtGroupRowActions({
      t,
      canCreateVoucher: false,
      ...h,
    })(row);
    expect(groups).toHaveLength(1);
    expect(groups[0].groupLabel).toBe("Tra cứu");
    expect(groups[0].items.map((i) => i.label)).toEqual(["Xem chi tiết"]);
  });

  it("thêm nhóm PHIẾU THU / CHI có Tạo phiếu thu và Tạo phiếu chi khi có quyền", () => {
    const h = handlers();
    const groups = buildDebtGroupRowActions({
      t,
      canCreateVoucher: true,
      ...h,
    })(row);
    expect(groups.map((g) => g.groupLabel)).toEqual([
      "Tra cứu",
      "Phiếu thu / chi",
    ]);
    expect(groups[1].items.map((i) => i.label)).toEqual([
      "Tạo phiếu thu",
      "Tạo phiếu chi",
    ]);
  });

  it("dòng tháng không có Tạo phiếu thu/chi dù có quyền", () => {
    const groups = buildDebtGroupRowActions({
      t,
      canCreateVoucher: true,
      ...handlers(),
    })({ ...row, groupBy: "month", groupKey: "2026-08" });
    expect(groups.map((g) => g.groupLabel)).toEqual(["Tra cứu"]);
  });

  it("Xem chi tiết gọi openGroup, Tạo phiếu thu/chi gọi createVoucher đúng loại", () => {
    const h = handlers();
    const groups = buildDebtGroupRowActions({
      t,
      canCreateVoucher: true,
      ...h,
    })(row);
    render(
      <>
        {groups.flatMap((g) =>
          g.items.map((item) => (
            <button key={item.label} type="button" onClick={item.onClick}>
              {item.label}
            </button>
          )),
        )}
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Xem chi tiết" }));
    expect(h.openGroup).toHaveBeenCalledWith(row);
    expect(h.createVoucher).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Tạo phiếu thu" }));
    expect(h.createVoucher).toHaveBeenLastCalledWith("RECEIPT", row);
    fireEvent.click(screen.getByRole("button", { name: "Tạo phiếu chi" }));
    expect(h.createVoucher).toHaveBeenLastCalledWith("PAYMENT", row);
  });
});
