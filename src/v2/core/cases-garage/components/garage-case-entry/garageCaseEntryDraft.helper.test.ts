import { describe, expect, it } from "vitest";
import {
  caseDetail,
  caseLine,
} from "../garage-case-quote/mocks/garageQuote.fixture";
import {
  buildGarageCaseEntrySavePlan,
  createGarageCaseEntryDraft,
  isGarageCaseEntryPlanEmpty,
  validateGarageCaseEntryDraft,
} from "./garageCaseEntryDraft.helper";
import {
  buildGarageCaseHeaderPayload,
  createGarageCaseHeaderDraft,
} from "./garageCaseEntryHeader.helper";
import {
  computeGarageEntryLineAmount,
  createNewGarageCaseLineDraft,
} from "./garageCaseEntryLines.helper";

const lineA = caseLine({ id: "a", lineNumber: 1 });
const lineB = caseLine({
  id: "b",
  lineNumber: 2,
  productCode: "DV-1",
  productTypeCode: "DV",
});
const deleted = caseLine({
  id: "x",
  lineNumber: 3,
  externalDeletedAt: "2026-11-01T00:00:00Z",
});
const record = caseDetail({
  receivedAt: "2026-12-01T01:44:00.000Z",
  services: [lineB, lineA, deleted],
});

describe("createGarageCaseEntryDraft", () => {
  it("lấy dòng còn hiệu lực theo số dòng, bỏ dòng đã xóa ở KGara", () => {
    const draft = createGarageCaseEntryDraft(record);
    expect(draft.lines.map((l) => l.key)).toEqual(["a", "b"]);
    expect(draft.header.licensePlate).toBe("51A-123.45");
  });

  it("bản nháp chưa sửa cho plan rỗng", () => {
    const plan = buildGarageCaseEntrySavePlan(
      record,
      createGarageCaseEntryDraft(record),
    );
    expect(isGarageCaseEntryPlanEmpty(plan)).toBe(true);
  });
});

describe("buildGarageCaseHeaderPayload", () => {
  it("chỉ gửi field đổi; trống thành null; năm thành số; ngày cùng thời điểm coi như không đổi", () => {
    const draft = {
      ...createGarageCaseHeaderDraft(record),
      diagnosis: "Kèn hỏng",
      chassisNumber: "  ",
      manufactureYear: "2019",
      receivedAt: "2026-12-01T08:44:00+07:00",
    };
    expect(
      buildGarageCaseHeaderPayload(
        { ...record, chassisNumber: "RL4" },
        { ...draft },
      ),
    ).toEqual({
      diagnosis: "Kèn hỏng",
      chassisNumber: null,
      manufactureYear: 2019,
    });
  });

  it("phiếu KGara không gửi mã khách", () => {
    const sync = { ...record, origin: "KGARA_SYNC" as const };
    const draft = { ...createGarageCaseHeaderDraft(sync), customerCode: "KH9" };
    expect(buildGarageCaseHeaderPayload(sync, draft)).toBeUndefined();
  });
});

describe("plan dòng", () => {
  it("tách dòng xóa, dòng sửa (gửi đủ field, giữ giá vốn) và dòng mới nối cuối", () => {
    const draft = createGarageCaseEntryDraft(record);
    const added = { ...createNewGarageCaseLineDraft(1), productName: "Rửa xe" };
    const plan = buildGarageCaseEntrySavePlan(record, {
      ...draft,
      lines: [{ ...draft.lines[0], quantity: 3 }, added],
    });
    expect(plan.removedLineIds).toEqual(["b"]);
    expect(plan.changedLines).toEqual([
      {
        lineId: "a",
        payload: expect.objectContaining({
          quantity: 3,
          unitPrice: 150_000,
          partsCost: 100_000,
          productCode: "PT001",
          lineNumber: 1,
          serviceAmount: undefined,
        }),
      },
    ]);
    expect(plan.addedLines).toEqual([
      expect.objectContaining({
        productName: "Rửa xe",
        quantity: 1,
        lineNumber: 3,
      }),
    ]);
  });

  it("dòng thiếu đơn giá giữ tiền dịch vụ/phụ tùng đang lưu", () => {
    const draft = createGarageCaseEntryDraft(record);
    const plan = buildGarageCaseEntrySavePlan(record, {
      ...draft,
      lines: [{ ...draft.lines[0], unitPrice: null }, draft.lines[1]],
    });
    expect(plan.changedLines[0].payload).toMatchObject({
      partsAmount: 300_000,
    });
  });

  it("gắn cấu hình khi có đổi", () => {
    const plan = buildGarageCaseEntrySavePlan(
      record,
      createGarageCaseEntryDraft(record),
      { internalNotes: "x" },
    );
    expect(plan.config).toEqual({ internalNotes: "x" });
    expect(isGarageCaseEntryPlanEmpty(plan)).toBe(false);
  });
});

describe("computeGarageEntryLineAmount", () => {
  it("SL × đơn giá − chiết khấu, rồi cộng thuế", () => {
    expect(
      computeGarageEntryLineAmount({
        ...createNewGarageCaseLineDraft(1),
        quantity: 2,
        unitPrice: 100_000,
        lineDiscountAmount: 10_000,
        taxRate: 10,
      }),
    ).toEqual({ beforeTax: 190_000, withTax: 209_000 });
  });
});

describe("validateGarageCaseEntryDraft", () => {
  it("báo biển số trống, năm sai, dòng thiếu tên/mã và số âm", () => {
    const draft = createGarageCaseEntryDraft(record);
    const errors = validateGarageCaseEntryDraft({
      header: { ...draft.header, licensePlate: " ", manufactureYear: "1800" },
      lines: [
        { ...draft.lines[0], quantity: -1 },
        createNewGarageCaseLineDraft(1),
      ],
    });
    expect(errors).toEqual({
      header: ["licensePlate", "manufactureYear"],
      lines: ["a", "new-1"],
    });
    expect(validateGarageCaseEntryDraft(draft)).toBeNull();
  });
});
