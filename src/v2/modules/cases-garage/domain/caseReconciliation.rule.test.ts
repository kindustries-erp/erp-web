import { describe, expect, it } from "vitest";
import {
  createSummary,
  GARAGE_RECON_UNRESOLVED_GROUP,
  toReconciliationBatchChange,
  toReconciliationChange,
  toReconciliationReview,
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

  it("đổi, gỡ chứng từ: chọn được, ghi rõ mã cũ và mã mới", () => {
    const change = (
      kind: "LINK_CHANGE" | "LINK_REMOVE",
      after: string | null,
    ) =>
      toReconciliationChange(
        {
          ...base,
          kind,
          target: "MANAGEMENT",
          field: "managementCode",
          before: "NH-001",
          after,
          fields: null,
          voucherCode: "PT-01",
        },
        fmt,
        label,
      );
    expect(change("LINK_CHANGE", "NH-002")).toMatchObject({
      selectable: true,
      linkCode: "Sao kê NH-001 → NH-002 · PT-01",
      beforeLabel: "NH-001",
      afterLabel: "NH-002",
    });
    expect(change("LINK_REMOVE", null)).toMatchObject({
      linkCode: "Sao kê NH-001 · PT-01",
      afterLabel: "",
    });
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

  it("CREATE có cảnh báo: mang câu cảnh báo, không ghi xung đột", () => {
    const change = toReconciliationChange(
      {
        ...base,
        conflict: true,
        warning: { message: "Mã dòng tiền sai", hint: "Kiểm tra mã" },
      },
      fmt,
    );
    expect(change).toMatchObject({
      warning: "Mã dòng tiền sai",
      conflict: false,
      selectable: true,
    });
    expect(toReconciliationChange(base, fmt).warning).toBeNull();
  });

  it("review: nhóm theo PDV, nhóm chưa xác định PDV, đếm nhóm", () => {
    const row = {
      id: "RECON:6",
      sheet: "RECON" as const,
      rowNumber: 6,
      status: "CREATE" as const,
      changeIds: ["create:6"],
      cells: { amount: 100 },
      current: null,
      messages: [],
    };
    const review = toReconciliationReview({
      groups: [
        {
          caseId: "c1",
          caseCode: "GR-PDV-001",
          plate: "51A-1",
          customer: "Khách A",
          outstanding: 500,
          counts: { error: 0, warning: 0, change: 1 },
          rows: [row],
        },
        {
          caseId: null,
          caseCode: "",
          plate: "",
          customer: "",
          outstanding: null,
          counts: { error: 1, warning: 0, change: 0 },
          rows: [],
        },
      ],
      counts: {
        cases: 1,
        rows: 2,
        error: 1,
        warning: 0,
        create: 1,
        link: 0,
        mismatch: 0,
        missing: 0,
        unchanged: 0,
      },
    });
    expect(review.counts.groups).toBe(1);
    expect(review.groups[0]).toMatchObject({
      key: "c1",
      code: "GR-PDV-001",
      title: "51A-1",
      subtitle: "Khách A",
      amount: 500,
      unresolved: false,
      rows: [row],
    });
    expect(review.groups[1]).toMatchObject({
      key: GARAGE_RECON_UNRESOLVED_GROUP,
      unresolved: true,
    });
  });

  it("xem lại lô: tạo phiếu hiện số tiền, lô hoàn tác đảo chiều", () => {
    const created: GarageReconApiChange = {
      ...base,
      fields: null,
      draft: {
        voucherType: "RECEIPT",
        amount: 1000,
        paymentMethod: "Tiền mặt",
        paymentContent: "1. KH thanh toán",
      },
      applied: true,
    };
    const view = (reverted: boolean) =>
      toReconciliationBatchChange(created, reverted, fmt, (t) => t);
    expect(view(false)).toMatchObject({
      linkCode: "Thu 1.000 · Tiền mặt · 1. KH thanh toán",
      currentLabel: null,
      afterLabel: "1.000",
      applied: true,
    });
    expect(view(true)).toMatchObject({
      beforeLabel: "1.000",
      afterLabel: null,
    });
  });

  it("xem lại lần gắn hóa đơn: trước đó chưa gắn thì nhãn rỗng, không thành số tiền 0", () => {
    const linked: GarageReconApiChange = {
      ...base,
      kind: "LINK_ADD",
      fields: null,
      after: "HD-1",
      applied: true,
    };
    const view = (reverted: boolean) =>
      toReconciliationBatchChange(linked, reverted, fmt, (t) => t);
    expect(view(false)).toMatchObject({ currentLabel: "", afterLabel: "HD-1" });
    expect(view(true)).toMatchObject({ beforeLabel: "HD-1", afterLabel: "" });
  });
});
