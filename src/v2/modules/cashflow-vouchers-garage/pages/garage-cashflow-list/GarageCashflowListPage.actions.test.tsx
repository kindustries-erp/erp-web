import { describe, expect, it, vi } from "vitest";
import type { CashflowVoucherRecord } from "@/v2/core/cashflow-vouchers";
import { buildGarageCashflowRowActions } from "./GarageCashflowListPage.actions";

const t = (key: string) => key.split(".").pop() as string;
const row = (status: string) =>
  ({ id: "v1", voucherCode: "PT-1", status }) as CashflowVoucherRecord;
const handlers = {
  onView: vi.fn(),
  onEdit: vi.fn(),
  onApprove: vi.fn(),
  onMarkPaid: vi.fn(),
  onPrint: vi.fn(),
  onCancel: vi.fn(),
};
const labels = (status: string, canUpdate = true, canCancel = true) =>
  buildGarageCashflowRowActions({ t, canUpdate, canCancel, ...handlers })(
    row(status),
  ).flatMap((g) => g.items.map((i) => `${i.label}${i.disabled ? "!" : ""}`));

describe("buildGarageCashflowRowActions", () => {
  it("theo luồng trạng thái", () => {
    expect(labels("PENDING")).toEqual([
      "view",
      "print",
      "edit",
      "approve",
      "markPaid",
      "cancel",
    ]);
    expect(labels("APPROVED")).toEqual([
      "view",
      "print",
      "edit",
      "markPaid",
      "cancel",
    ]);
    expect(labels("PAID")).toEqual(["view", "print", "edit", "cancel"]);
    expect(labels("CANCELLED")).toEqual(["view", "print", "edit!", "cancel!"]);
  });

  it("thiếu quyền thì chỉ còn tra cứu", () => {
    expect(labels("PENDING", false, false)).toEqual(["view", "print"]);
  });

  it("bấm Hủy gọi onCancel với dòng", () => {
    const groups = buildGarageCashflowRowActions({
      t,
      canUpdate: true,
      canCancel: true,
      ...handlers,
    })(row("PAID"));
    groups[1].items.find((i) => i.label === "cancel")?.onClick?.();
    expect(handlers.onCancel).toHaveBeenCalledWith(row("PAID"));
  });

  it("thêm Mở Mini View vào nhóm Tra cứu khi có onOpenMiniView", () => {
    const onOpenMiniView = vi.fn();
    const groups = buildGarageCashflowRowActions({
      t,
      canUpdate: true,
      canCancel: true,
      ...handlers,
      onOpenMiniView,
    })(row("PAID"));
    expect(groups[0].items[1]?.label).toBe("openFromRow");
    groups[0].items[1]?.onClick?.();
    expect(onOpenMiniView).toHaveBeenCalledWith(row("PAID"));
  });
});
