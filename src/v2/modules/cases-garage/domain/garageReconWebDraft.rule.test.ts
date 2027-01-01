import { describe, expect, it } from "vitest";
import { garageReconWebFixture as view } from "../testing/garageReconWeb.fixture";
import { computeGarageRecon } from "./garageReconWebCalc.rule";
import {
  addDraftRow,
  canFillCell,
  countFilledRows,
  resetDraftRow,
  setDraftCell,
} from "./garageReconWebDraft.rule";
import { listDocumentCandidates } from "./garageReconWebPicker.rule";

const computed = computeGarageRecon(view, []);
const work = computed.work!;

describe("nháp đối soát web", () => {
  it("hàng đã có phiếu: không điền phiếu mới, đổi được sao kê; mã thu chi luôn chỉ xem", () => {
    expect(canFillCell(work[0], "newAmount")).toBe(false);
    expect(canFillCell(work[0], "statementCode")).toBe(true);
    expect(canFillCell(work[0], "statementFrom")).toBe(false);
    expect(canFillCell(work[1], "statementCode")).toBe(true);
    expect(canFillCell(work[5], "newAmount")).toBe(true);
    expect(canFillCell(work[5], "party")).toBe(false);
    expect(canFillCell(work[5], "voucherCode")).toBe(false);
  });

  it("ghi, sửa rồi xóa ô: ô trống không nằm trong cells, hàng hết ô thì bỏ", () => {
    let draft = setDraftCell([], work[5], "newAmount", 100);
    expect(draft).toEqual([
      {
        id: view.rowIds[5],
        caseCode: "PDV-1",
        category: "Chi hoa hồng",
        party: "Môi giới M",
        cells: { newAmount: 100 },
      },
    ]);
    draft = setDraftCell(draft, work[5], "note", "ghi chú");
    draft = setDraftCell(draft, work[5], "newAmount", "");
    expect(draft[0].cells).toEqual({ note: "ghi chú" });
    expect(setDraftCell(draft, work[5], "note", null)).toEqual([]);
  });

  it("ô không điền được thì giữ nguyên nháp", () => {
    const draft = addDraftRow([], "a");
    expect(setDraftCell(draft, work[0], "newAmount", 1)).toBe(draft);
  });

  it("đổi, gỡ chứng từ đã gắn: gửi kèm mã cũ; chọn lại mã cũ thì hết thay đổi", () => {
    const saved = String(work[0].base.statementCode);
    const moved = setDraftCell([], work[0], "statementCode", "NH-9");
    expect(moved[0].cells).toEqual({
      statementCode: "NH-9",
      statementFrom: saved,
    });
    const cleared = setDraftCell(moved, work[0], "statementCode", null);
    expect(cleared[0].cells.statementCode).toBe("__CLEAR__");
    expect(countFilledRows(cleared)).toBe(1);
    const shown = computeGarageRecon(view, cleared);
    expect(shown.work![0].cells).toMatchObject({
      statementCode: null,
      statement: 0,
    });
    expect(shown.work![0].cells).not.toHaveProperty("statementFrom");
    const bank = shown.bank!.find((r) => r.cells.code === saved)!;
    expect(bank.cells.usedBy).toBe("Chưa gắn");
    expect(setDraftCell(cleared, work[0], "statementCode", saved)).toEqual([]);
  });

  it("bỏ thay đổi ở một hàng, giữ ghi chú riêng", () => {
    let draft = setDraftCell([], work[0], "memo", "hỏi lại");
    draft = setDraftCell(draft, work[0], "statementCode", null);
    draft = setDraftCell(draft, work[5], "newAmount", 1);
    const reset = resetDraftRow(draft, work[0].id);
    expect(reset[0].cells).toEqual({ memo: "hỏi lại" });
    expect(resetDraftRow(reset, work[5].id)).toHaveLength(1);
  });

  it("ghi chú riêng điền ở mọi hàng, không tính là đã điền", () => {
    const draft = setDraftCell([], work[0], "memo", "hỏi lại thợ");
    expect(draft[0].cells).toEqual({ memo: "hỏi lại thợ" });
    expect(countFilledRows(draft)).toBe(0);
    const both = setDraftCell(draft, work[5], "note", "x");
    expect(countFilledRows(both)).toBe(1);
  });

  it("hàng thêm giữ lại dù trống, chưa tính là đã điền", () => {
    const draft = addDraftRow([], "a");
    const added = computeGarageRecon(view, draft).work![9];
    const named = setDraftCell(draft, added, "caseCode", " PDV-1 ");
    expect(named[0]).toMatchObject({ id: "new:a", caseCode: "PDV-1" });
    expect(countFilledRows(named)).toBe(0);
  });
});

describe("listDocumentCandidates", () => {
  it("hàng thu: chỉ sao kê tiền vào còn tiền, bỏ chuyển nội bộ", () => {
    const codes = listDocumentCandidates(computed, work[1], "statementCode")
      .filter((c) => !c.usedUp)
      .map((c) => c.code);
    expect(codes).toEqual(["NH-2"]);
  });

  it("hàng thu lấy hóa đơn đầu ra còn tiền, bỏ hóa đơn đã hủy", () => {
    const out = listDocumentCandidates(computed, work[2], "invoiceCode");
    expect(out.map((c) => [c.code, c.left])).toEqual([["K26-1", 6_000_000]]);
  });

  it("hàng chi không thấy hóa đơn đầu ra", () => {
    const list = listDocumentCandidates(computed, work[4], "invoiceCode");
    expect(list.every((c) => !c.code.startsWith("K26-1"))).toBe(true);
  });
});
