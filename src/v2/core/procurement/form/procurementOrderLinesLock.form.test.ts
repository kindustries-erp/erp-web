import { describe, expect, it } from "vitest";
import { emptyProcurementLine } from "./procurementLine.form";
import {
  isOrderLinesLocked,
  orderFormFromRequestDraft,
} from "./procurementOrder.form";
import type {
  ProcurementPoDraft,
  ProcurementRequestDetail,
} from "../procurement.types";

const request = {
  id: "pr1",
  requestNo: "GDNM-1",
  branchId: null,
  branchName: null,
  neededDate: null,
  lines: [],
} as unknown as ProcurementRequestDetail;

describe("isOrderLinesLocked", () => {
  it("PO lập tay không khóa dòng", () => {
    expect(
      isOrderLinesLocked({ requestId: null, lines: [emptyProcurementLine()] }),
    ).toBe(false);
  });

  it("PO từ PR có dòng gắn dòng đề nghị thì khóa", () => {
    const line = { ...emptyProcurementLine(), requestLineId: "rl1" };
    expect(isOrderLinesLocked({ requestId: "pr1", lines: [line] })).toBe(true);
  });

  it("PO từ PR không có dòng: form 1 dòng trống, không khóa", () => {
    const draft = { lines: [] } as unknown as ProcurementPoDraft;
    const form = orderFormFromRequestDraft(request, draft);
    expect(form.requestId).toBe("pr1");
    expect(form.lines).toHaveLength(1);
    expect(form.lines[0].requestLineId).toBeNull();
    expect(isOrderLinesLocked(form)).toBe(false);
  });
});
