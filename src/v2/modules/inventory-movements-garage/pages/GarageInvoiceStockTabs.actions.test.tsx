import { describe, expect, it, vi } from "vitest";
import type { InvoiceItemLinkRow } from "@/v2/core/inventory-movements";
import { buildInvoiceLinkRowActions } from "./GarageInvoiceStockTabs.actions";

const t = (_key: string, fallback?: string) => fallback ?? _key;
const row = (status: string) =>
  ({ id: "line-1", status }) as InvoiceItemLinkRow;
const labels = (status: string) =>
  buildInvoiceLinkRowActions(t, row(status), vi.fn(), vi.fn())[0].items.map(
    (item) => item.label,
  );

describe("buildInvoiceLinkRowActions", () => {
  it("dòng chờ ghép: ghép và bỏ qua, không có đưa về chờ ghép", () => {
    expect(labels("PENDING")).toEqual(["Ghép mã hàng", "Bỏ qua dòng"]);
  });

  it("dòng đã ghi sổ: đủ ba việc", () => {
    expect(labels("POSTED")).toEqual([
      "Ghép mã hàng",
      "Bỏ qua dòng",
      "Đưa về chờ ghép",
    ]);
  });

  it("dòng đã bỏ qua: không bỏ qua lần nữa", () => {
    expect(labels("IGNORED")).toEqual(["Ghép mã hàng", "Đưa về chờ ghép"]);
  });

  it("bấm từng việc thì gọi đúng hàm với đúng dòng", () => {
    const onMatch = vi.fn();
    const onConfirm = vi.fn();
    const target = row("SHORT");
    const [match, ignore, reset] = buildInvoiceLinkRowActions(
      t,
      target,
      onMatch,
      onConfirm,
    )[0].items;
    match.onClick();
    ignore.onClick();
    reset.onClick();
    expect(onMatch).toHaveBeenCalledWith(target);
    expect(onConfirm).toHaveBeenNthCalledWith(1, {
      kind: "ignore",
      row: target,
    });
    expect(onConfirm).toHaveBeenNthCalledWith(2, {
      kind: "reset",
      row: target,
    });
  });
});
