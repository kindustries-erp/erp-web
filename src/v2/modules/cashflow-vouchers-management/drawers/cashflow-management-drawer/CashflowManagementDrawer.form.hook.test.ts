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

  it("cờ hóa đơn: chưa xác định là null, đổi thì gửi đúng giá trị", () => {
    expect(initial.hasInvoice).toBeNull();
    expect(
      toCashflowLabelPayload(initial, { ...initial, hasInvoice: false }),
    ).toEqual({ hasInvoice: false });
    const withInvoice = { ...initial, hasInvoice: true };
    expect(
      toCashflowLabelPayload(withInvoice, { ...initial, hasInvoice: null }),
    ).toEqual({ hasInvoice: null });
  });

  it("đối tượng lấy từ hóa đơn thì không tạo được payload", () => {
    expect(
      toCashflowLabelPayload(initial, {
        ...initial,
        partner: "invoice:0101:Công ty X",
      }),
    ).toBeNull();
  });

  it("đổi phân loại mà mục đích cũ không hợp lệ thì bỏ mục đích", () => {
    const next = applyCashflowLabelPatch(initial, {
      classification: "FINANCING",
    });
    expect(next.purpose).toBeNull();
    expect(toCashflowLabelPayload(initial, next)).toEqual({
      cashflowClassification: "FINANCING",
      cashflowPurpose: null,
    });
  });
});
