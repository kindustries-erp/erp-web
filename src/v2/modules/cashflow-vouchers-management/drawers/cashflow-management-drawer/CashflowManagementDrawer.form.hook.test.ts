import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import {
  toCashflowLabelDraft,
  toCashflowLabelPayload,
  useCashflowLabelForm,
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

  it("đối tượng lấy từ hóa đơn thì không tạo được payload", () => {
    expect(
      toCashflowLabelPayload(initial, {
        ...initial,
        partner: "invoice:0101:Công ty X",
      }),
    ).toBeNull();
  });

  it("đổi phân loại thì bỏ mục đích không còn hợp lệ", () => {
    const { result } = renderHook(() => useCashflowLabelForm(record));
    expect(result.current.dirty).toBe(false);
    act(() => result.current.change({ classification: "FINANCING" }));
    expect(result.current.draft.purpose).toBeNull();
    expect(result.current.payload).toEqual({
      cashflowClassification: "FINANCING",
      cashflowPurpose: null,
    });
    expect(result.current.dirty).toBe(true);
  });
});
