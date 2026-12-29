import { describe, expect, it } from "vitest";
import type { ProcurementOrderFormValue } from "../../../../form/procurementOrder.form";
import { buildOrderViewRows } from "./ProcurementOrderHeaderSection.rows";

const form = {
  requestId: "7d35cd7a-9fc3-4eb0-90a4-3ac22fae691b",
  orderDate: "2026-12-25",
  lines: [],
} as unknown as ProcurementOrderFormValue;
const t = (_key: string, fallback: string) => fallback;
const valueOf = (label: string, key: string) =>
  buildOrderViewRows(form, t, label, true).find((row) => row.key === key)
    ?.value;

describe("buildOrderViewRows", () => {
  it("hiện số đề nghị, ngày dạng dd/MM/yyyy", () => {
    expect(valueOf("GDNM-20261225-073", "request")).toBe("GDNM-20261225-073");
    expect(valueOf("", "orderDate")).toBe("25/12/2026");
  });

  it("chưa có số đề nghị thì hiện gạch, không lộ mã nội bộ", () => {
    expect(valueOf("", "request")).toBe("—");
  });
});
