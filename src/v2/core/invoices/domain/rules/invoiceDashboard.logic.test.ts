import { describe, expect, it, vi } from "vitest";
import {
  buildInvoiceMonthSeries,
  buildInvoicePartnerItems,
  toInvoiceKpis,
} from "./invoiceDashboard.logic";

const flow = (preVat: number, vat = 0) => ({
  count: 1,
  preVat,
  vat,
  total: preVat + vat,
});

describe("toInvoiceKpis", () => {
  it("bán ra lấy từ OUT, mua vào lấy từ IN", () => {
    expect(toInvoiceKpis({ out: flow(1_000, 80), in: flow(300, 24) })).toEqual({
      sales: 1_000,
      purchases: 300,
      margin: 700,
      vatOut: 80,
      vatIn: 24,
      vatNet: 56,
    });
  });
});

describe("buildInvoiceMonthSeries", () => {
  it("nhãn Bán ra đi với số OUT, Mua vào đi với số IN", () => {
    const series = buildInvoiceMonthSeries(
      [{ month: "2026-12", out: flow(9), in: flow(4) }],
      "preVat",
      { out: "Bán ra", in: "Mua vào" },
      { in: "green", out: "orange" },
    );
    expect(series.map((s) => [s.label, s.data[0], s.color])).toEqual([
      ["Bán ra", 9, "green"],
      ["Mua vào", 4, "orange"],
    ]);
  });
});

describe("buildInvoicePartnerItems", () => {
  const labels = { unnamed: "Không có tên", others: "Còn lại" };

  it("dòng có tên hoặc MST thì bấm được, phần còn lại màu xám ở cuối", () => {
    const onOpen = vi.fn();
    const partner = { taxCode: "01", name: "A", count: 1, amount: 5 };
    const items = buildInvoicePartnerItems(
      {
        items: [partner, { taxCode: null, name: null, count: 1, amount: 2 }],
        others: 3,
      },
      labels,
      onOpen,
    );
    items[0].onSelect?.();
    expect(onOpen).toHaveBeenCalledWith(partner);
    expect(items[1]).toMatchObject({
      label: "Không có tên",
      onSelect: undefined,
    });
    expect(items[2]).toMatchObject({ label: "Còn lại", value: 3, muted: true });
  });

  it("không còn phần dư thì không thêm dòng", () => {
    expect(
      buildInvoicePartnerItems({ items: [], others: 0 }, labels, vi.fn()),
    ).toEqual([]);
  });
});
