import { describe, expect, it } from "vitest";
import {
  emptyProcurementLine,
  isBlankProcurementLine,
  validateProcurementLines,
} from "./procurementLine.form";
import {
  emptyRequestForm,
  requestFormFromDetail,
  toRequestCreatePayload,
  toRequestLinesPayload,
  validateRequestForm,
} from "./procurementRequest.form";
import type { ProcurementRequestDetail } from "../procurement.types";

const TODAY = "2026-12-08";
const filled = () => ({ ...emptyProcurementLine(), itemName: "Lọc gió" });

describe("Dòng hàng tùy chọn (PR Garage)", () => {
  it("dòng mặc định chưa nhập là dòng trắng; có tên thì không", () => {
    expect(isBlankProcurementLine(emptyProcurementLine())).toBe(true);
    expect(isBlankProcurementLine(filled())).toBe(false);
    expect(
      isBlankProcurementLine({ ...emptyProcurementLine(), qty: "3" }),
    ).toBe(false);
  });

  it("allowEmpty: 0 dòng hợp lệ; mặc định vẫn báo empty", () => {
    expect(validateProcurementLines([], false, true)).toBeNull();
    expect(validateProcurementLines([])).toBe("empty");
  });

  it("form mới không có dòng khi tùy chọn, giữ 1 dòng trống ở luồng thường", () => {
    expect(emptyRequestForm(TODAY, true).lines).toEqual([]);
    expect(emptyRequestForm(TODAY).lines).toHaveLength(1);
  });

  it("tùy chọn: dòng trắng bị bỏ khi kiểm và khi gửi", () => {
    const form = {
      ...emptyRequestForm(TODAY, true),
      lines: [emptyProcurementLine(), filled()],
    };
    expect(validateRequestForm(form, true, true).lines).toBeUndefined();
    expect(toRequestCreatePayload(form, true).lines).toHaveLength(1);
    expect(toRequestLinesPayload(form, true)).toHaveLength(1);
    const onlyBlank = { ...form, lines: [emptyProcurementLine()] };
    expect(validateRequestForm(onlyBlank, true, true)).toEqual({});
    expect(toRequestCreatePayload(onlyBlank, true).lines).toEqual([]);
  });

  it("tùy chọn: dòng nhập dở (có số lượng, thiếu tên) vẫn báo lỗi", () => {
    const form = {
      ...emptyRequestForm(TODAY, true),
      lines: [{ ...emptyProcurementLine(), qty: "2" }],
    };
    expect(validateRequestForm(form, true, true).lines).toBe("itemName");
  });

  it("luồng thường: dòng trắng vẫn bị báo thiếu tên", () => {
    expect(validateRequestForm(emptyRequestForm(TODAY)).lines).toBe("itemName");
  });

  it("chi tiết không có dòng: tùy chọn thì [], luồng thường thêm 1 dòng trống", () => {
    const detail = {
      branchId: null,
      branchName: null,
      requestDate: TODAY,
      neededDate: null,
      title: "PR",
      remarks: null,
      lines: [],
    } as unknown as ProcurementRequestDetail;
    expect(requestFormFromDetail(detail, true).lines).toEqual([]);
    expect(requestFormFromDetail(detail).lines).toHaveLength(1);
  });
});
