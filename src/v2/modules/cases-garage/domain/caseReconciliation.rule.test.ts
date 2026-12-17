import { describe, expect, it } from "vitest";
import {
  createSummary,
  toReconciliationChange,
} from "./caseReconciliation.rule";
import type { GarageReconApiChange } from "./caseReconciliation.type";

const fmt = (value: number) => value.toLocaleString("vi-VN");

const base: GarageReconApiChange = {
  id: "c1",
  kind: "CREATE",
  groupId: "case-1",
  entityId: null,
  field: null,
  before: null,
  after: null,
  current: null,
  conflict: false,
  rowNumber: 5,
  fields: {
    type: "Thu",
    amount: "200000.00",
    method: "Tiền mặt",
    content: "2. Tất toán",
  },
  caseCode: "GR-PDV-001",
  voucherCode: null,
};

describe("caseReconciliation.rule", () => {
  it("tóm tắt phiếu sẽ tạo", () => {
    expect(createSummary(base, fmt)).toBe(
      "Thu 200.000 · Tiền mặt · 2. Tất toán",
    );
  });

  it("CREATE chọn được, linkCode là tóm tắt", () => {
    const change = toReconciliationChange(base, fmt);
    expect(change.selectable).toBe(true);
    expect(change.entityCode).toBe("GR-PDV-001");
    expect(change.linkCode).toContain("Thu 200.000");
  });

  it("MISMATCH chỉ xem, định dạng tiền khi lệch số tiền", () => {
    const change = toReconciliationChange(
      {
        ...base,
        kind: "MISMATCH",
        entityId: "case-1:v1",
        field: "amount",
        before: "100000.00",
        after: "150000.00",
        current: "100000.00",
        fields: null,
        voucherCode: "PT-01",
      },
      fmt,
    );
    expect(change.selectable).toBe(false);
    expect(change.linkCode).toBe("PT-01");
    expect(change.afterLabel).toBe("150.000");
    expect(change.beforeLabel).toBe("100.000");
  });

  it("MISSING với ô chữ giữ nhãn null", () => {
    const change = toReconciliationChange(
      { ...base, kind: "MISSING", field: "note", after: "x", fields: null },
      fmt,
    );
    expect(change.afterLabel).toBeNull();
    expect(change.selectable).toBe(false);
  });

  const label = (t: string) => (t === "INVOICE" ? "Hóa đơn" : "Sao kê");

  it("LINK_ADD sao kê chọn được, linkCode gồm đích, mã dòng tiền và mã phiếu", () => {
    const change = toReconciliationChange(
      {
        ...base,
        kind: "LINK_ADD",
        target: "MANAGEMENT",
        entityId: "case-1:v1",
        field: "managementCode",
        after: "NH-001",
        fields: null,
        voucherCode: "PT-01",
      },
      fmt,
      label,
    );
    expect(change.selectable).toBe(true);
    expect(change.linkCode).toBe("Sao kê NH-001 · PT-01");
  });

  it("LINK_ADD hóa đơn chọn được; dòng hóa đơn MISSING chỉ xem", () => {
    const add = toReconciliationChange(
      {
        ...base,
        kind: "LINK_ADD",
        target: "INVOICE",
        entityId: "inv-1",
        field: "invoice",
        after: "1C26TAA 123",
        fields: null,
      },
      fmt,
      label,
    );
    expect(add).toMatchObject({
      selectable: true,
      linkCode: "Hóa đơn 1C26TAA 123",
    });
    const missing = toReconciliationChange(
      {
        ...base,
        kind: "MISSING",
        target: "INVOICE",
        entityId: "inv-0",
        field: "invoice",
        before: "1C26TAA 99",
        fields: null,
      },
      fmt,
      label,
    );
    expect(missing).toMatchObject({ selectable: false, linkCode: null });
  });
});
