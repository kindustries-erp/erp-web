import { describe, expect, it } from "vitest";

import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import {
  toCashflowLabelDraft,
  toCashflowLabelPayload,
  applyCashflowLabelPatch,
} from "./CashflowManagementDrawer.form.hook";

const record = {
  id: "v1",
  note: "cũ",
  partnerId: "p1",
  partnerName: "TÊN TRÊN SAO KÊ",
  partnerMasterName: "NCC A",
  branchIds: ["b1", "b2"],
  cashflowClassification: "OPERATING",
  cashflowPurpose: "SALARY",
} as unknown as CashflowManagementDetail;

const initial = toCashflowLabelDraft(record);

describe("nhãn dòng tiền", () => {
  it("bản nháp lấy tên đối tác trong danh mục", () => {
    expect(initial.partnerLabel).toBe("NCC A");
    expect(initial.partner).toBe("master:p1");
  });

  it("chỉ gửi trường đã đổi, thứ tự chi nhánh không tính là đổi", () => {
    expect(
      toCashflowLabelPayload(initial, {
        ...initial,
        branchIds: ["b2", "b1"],
        note: "  mới ",
        partner: null,
      }),
    ).toEqual({ note: "mới", partnerId: null });
  });

  it("trạng thái hóa đơn: dòng cũ suy từ hasInvoice, đổi thì gửi invoiceStatus", () => {
    expect(initial.invoiceStatus).toBeNull();
    expect(
      toCashflowLabelDraft({ ...record, hasInvoice: true }).invoiceStatus,
    ).toBe("HAS");
    expect(
      toCashflowLabelPayload(initial, { ...initial, invoiceStatus: "PENDING" }),
    ).toEqual({ invoiceStatus: "PENDING" });
    const withInvoice = { ...initial, invoiceStatus: "HAS" as const };
    expect(
      toCashflowLabelPayload(withInvoice, { ...initial, invoiceStatus: null }),
    ).toEqual({ invoiceStatus: null });
  });

  it("đối tượng lấy từ hóa đơn thì không tạo được payload", () => {
    expect(
      toCashflowLabelPayload(initial, {
        ...initial,
        partner: "invoice:0101:Công ty X",
      }),
    ).toBeNull();
  });

  it("nhóm tự suy theo mục đích, chỉ gửi mục đích", () => {
    const next = applyCashflowLabelPatch(initial, { purpose: "LOAN" });
    expect(next.classification).toBe("FINANCING");
    expect(toCashflowLabelPayload(initial, next)).toEqual({
      cashflowPurpose: "LOAN",
    });
  });

  it("mục đích sai chiều thì bỏ", () => {
    const next = applyCashflowLabelPatch(
      initial,
      { purpose: "CUSTOMER_PAYMENT" },
      "OUT",
    );
    expect(next.purpose).toBeNull();
  });
});
