import { describe, expect, it, vi } from "vitest";
import {
  buildAccountItems,
  buildFlowMonthSeries,
  buildPurposeItems,
  buildTopPaymentItems,
  unlinkedPercent,
} from "./cashflowOverview.rule";

describe("cashflowOverview.rule", () => {
  it("tiền vào đi với cột đầu, tiền ra cột sau", () => {
    const series = buildFlowMonthSeries(
      [{ month: "2026-12", cashIn: 9, cashOut: 4 }],
      { in: "Vào", out: "Ra" },
      { in: "green", out: "orange" },
    );
    expect(series.map((s) => [s.label, s.data[0], s.color])).toEqual([
      ["Vào", 9, "green"],
      ["Ra", 4, "orange"],
    ]);
  });

  it("chưa phân loại màu xám và mở với mục đích null", () => {
    const onOpen = vi.fn();
    const items = buildPurposeItems(
      [
        { purpose: "SALARY", amount: 5 },
        { purpose: null, amount: 9 },
      ],
      (p) => p ?? "Chưa phân loại",
      onOpen,
    );
    expect(items[1]).toMatchObject({ label: "Chưa phân loại", muted: true });
    items[1].onSelect?.();
    expect(onOpen).toHaveBeenCalledWith(null);
  });

  it("bỏ tài khoản hết tiền, giữ tài khoản âm", () => {
    const account = (id: string, balance: number) => ({
      id,
      sourceType: "BANK" as const,
      name: id,
      accountNumber: "01",
      balance,
    });
    expect(
      buildAccountItems(
        [account("a", 5), account("b", 0), account("c", -2)],
        vi.fn(),
      ).map((i) => i.key),
    ).toEqual(["a", "c"]);
  });

  it("khoản chi: tên đối tượng trước, thiếu thì diễn giải, rồi chữ dự phòng", () => {
    const payment = (
      partnerName: string | null,
      description: string | null,
    ) => ({
      id: "1",
      date: "2026-12-05",
      sourceType: "BANK" as const,
      partnerName,
      description,
      amount: 1,
    });
    const items = buildTopPaymentItems(
      [payment("A", "trả tiền"), payment(null, "phí"), payment(null, null)],
      "Không tên",
      vi.fn(),
    );
    expect(items.map((i) => [i.label, i.description])).toEqual([
      ["A", "05/12 · trả tiền"],
      ["phí", "05/12"],
      ["Không tên", "05/12"],
    ]);
  });

  it("tỷ lệ chưa gắn", () => {
    expect(unlinkedPercent({ cashIn: 60, cashOut: 40, unlinked: 83 })).toBe(83);
    expect(unlinkedPercent({ cashIn: 0, cashOut: 0, unlinked: 0 })).toBe(0);
  });
});
