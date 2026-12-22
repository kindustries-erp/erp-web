import { describe, expect, it } from "vitest";
import {
  caseDetail,
  caseLine,
} from "../garage-case-quote/mocks/garageQuote.fixture";
import {
  buildGarageCaseCreatePayload,
  buildGarageCaseEntrySavePlan,
  createGarageCaseEntryDraft,
  createNewGarageCaseEntryDraft,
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
  garageLineTypeOfItem,
  isBlankGarageCaseLine,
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
  it("tách dòng xóa, dòng sửa (gửi đủ field, giá vốn theo SL mới) và dòng mới nối cuối", () => {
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
          // Phiếu nhập ở ERP: partsCost là tổng vốn = đơn giá vốn 50.000 × SL 3
          partsCost: 150_000,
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
    ).toEqual({ beforeTax: 190_000, taxAmount: 19_000, withTax: 209_000 });
  });
});

describe("validateGarageCaseEntryDraft", () => {
  it("báo biển số trống, năm sai, dòng thiếu tên/mã và số âm", () => {
    const draft = createGarageCaseEntryDraft(record);
    const errors = validateGarageCaseEntryDraft({
      ...draft,
      header: { ...draft.header, licensePlate: " ", manufactureYear: "1800" },
      lines: [
        { ...draft.lines[0], quantity: -1 },
        { ...createNewGarageCaseLineDraft(1), unitPrice: 50_000 },
        createNewGarageCaseLineDraft(2),
      ],
    });
    // Dòng new-2 hoàn toàn trống: bỏ qua, không báo lỗi.
    expect(errors).toEqual({
      header: ["licensePlate", "manufactureYear"],
      quote: [],
      lines: ["a", "new-1"],
      // Phiếu mẫu đang xuất hóa đơn: dòng mới chưa có thuế suất.
      taxLines: ["new-1"],
    });
    expect(validateGarageCaseEntryDraft(draft)).toBeNull();
  });

  it("báo ô báo giá sai cho cả phiếu NATIVE và KGARA_SYNC", () => {
    const draft = createGarageCaseEntryDraft(record);
    const bad = { ...draft, quote: { ...draft.quote, discountRate: 150 } };
    expect(validateGarageCaseEntryDraft(bad)?.quote).toEqual(["discountRate"]);
    expect(
      validateGarageCaseEntryDraft(bad, { origin: "KGARA_SYNC" })?.quote,
    ).toEqual(["discountRate"]);
  });
});

describe("báo giá trong kế hoạch lưu", () => {
  it("chỉ đổi báo giá: plan có quote, không có header", () => {
    const draft = createGarageCaseEntryDraft(record);
    const plan = buildGarageCaseEntrySavePlan(record, {
      ...draft,
      quote: { ...draft.quote, brokerName: "Bình", discountRate: 5 },
    });
    expect(plan.header).toBeUndefined();
    expect(plan.quote).toEqual({ brokerName: "Bình", discountRate: 5 });
    expect(isGarageCaseEntryPlanEmpty(plan)).toBe(false);
  });

  it("phiếu KGara: vẫn đưa báo giá thay đổi vào kế hoạch lưu", () => {
    const sync = { ...record, origin: "KGARA_SYNC" as const };
    const draft = createGarageCaseEntryDraft(sync);
    const plan = buildGarageCaseEntrySavePlan(sync, {
      ...draft,
      quote: { ...draft.quote, brokerName: "Bình" },
    });
    expect(plan.quote).toEqual({ brokerName: "Bình" });
  });
});

describe("phiếu mới", () => {
  it("phiếu mới: ngày báo giá mặc định lúc mở form, nguồn điền sẵn có ngày thì giữ", () => {
    const now = new Date("2026-12-09T03:15:00.000Z");
    const draft = createNewGarageCaseEntryDraft({ licensePlate: "51A-1" }, now);
    expect(draft.header.issuedAt).toBe("2026-12-09T03:15:00.000Z");
    expect(buildGarageCaseCreatePayload(draft).issuedAt).toBe(
      "2026-12-09T03:15:00.000Z",
    );
    expect(
      createNewGarageCaseEntryDraft(
        { issuedAt: "2026-12-01T01:00:00.000Z" },
        now,
      ).header.issuedAt,
    ).toBe("2026-12-01T01:00:00.000Z");
  });

  it("bản nháp mới có sẵn một dòng trống; Lưu không gửi dòng trống", () => {
    const draft = createNewGarageCaseEntryDraft({
      licensePlate: "51A-1",
      customerPhone: "84912345678",
      customerName: "Anh An",
    });
    expect(draft.lines).toHaveLength(1);
    expect(isBlankGarageCaseLine(draft.lines[0])).toBe(true);
    expect(
      validateGarageCaseEntryDraft(draft, { origin: "NATIVE" }),
    ).toBeNull();
    expect(buildGarageCaseCreatePayload(draft).services).toBeUndefined();
    expect(buildGarageCaseCreatePayload(draft).quote).toBeUndefined();
    expect(
      buildGarageCaseCreatePayload({
        ...draft,
        quote: {
          ...draft.quote,
          isInsuranceVehicle: true,
          insurerReceivableAmount: 500_000,
        },
      }).quote,
    ).toEqual({ isInsuranceVehicle: true, insurerReceivableAmount: 500_000 });

    const filled = {
      ...draft,
      lines: [
        draft.lines[0],
        { ...createNewGarageCaseLineDraft(1), productName: "Thay nhớt" },
        createNewGarageCaseLineDraft(2),
      ],
    };
    expect(buildGarageCaseCreatePayload(filled).services).toEqual([
      expect.objectContaining({ productName: "Thay nhớt", lineNumber: 1 }),
    ]);
  });

  it("sửa phiếu: dòng trống thêm vào không tính là dòng mới", () => {
    const draft = createGarageCaseEntryDraft(record);
    const plan = buildGarageCaseEntrySavePlan(record, {
      ...draft,
      lines: [...draft.lines, createNewGarageCaseLineDraft(1)],
    });
    expect(isGarageCaseEntryPlanEmpty(plan)).toBe(true);
  });

  it("loại dòng theo loại hàng danh mục: DV là dịch vụ, còn lại phụ tùng", () => {
    expect(garageLineTypeOfItem("DV")).toBe("DV");
    expect(garageLineTypeOfItem("dv")).toBe("DV");
    expect(garageLineTypeOfItem("VT")).toBe("PT");
    expect(garageLineTypeOfItem(undefined)).toBe("PT");
  });
});
