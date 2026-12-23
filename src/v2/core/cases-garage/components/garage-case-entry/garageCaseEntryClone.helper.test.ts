import { describe, expect, it } from "vitest";
import {
  caseDetail,
  caseLine,
} from "../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseCloneDraft } from "./garageCaseEntryClone.helper";
import { buildGarageCaseCreatePayload } from "./garageCaseEntryDraft.helper";

const NOW = new Date("2026-12-14T03:00:00.000Z");

const record = caseDetail({
  diagnosis: "Kèn hỏng",
  receivedAt: "2026-12-01T01:44:00.000Z",
  completedAt: "2026-12-02T01:44:00.000Z",
  issuedAt: "2026-12-01T00:00:00.000Z",
  services: [
    caseLine({ id: "b", lineNumber: 2, productCode: "DV-1" }),
    caseLine({ id: "a", lineNumber: 1 }),
    caseLine({ id: "x", lineNumber: 3, externalDeletedAt: "2026-11-01" }),
  ],
});

describe("createGarageCaseCloneDraft", () => {
  it("giữ khách, xe, chẩn đoán; bỏ mốc tiến độ; ngày báo giá là lúc mở form", () => {
    const { header } = createGarageCaseCloneDraft(record, NOW);
    expect(header.licensePlate).toBe("51A-123.45");
    expect(header.diagnosis).toBe("Kèn hỏng");
    expect(header.receivedAt).toBe("");
    expect(header.completedAt).toBe("");
    expect(header.issuedAt).toBe(NOW.toISOString());
  });

  it("chép dòng còn hiệu lực thành dòng mới không có lineId", () => {
    const { lines } = createGarageCaseCloneDraft(record, NOW);
    expect(lines.map((l) => [l.key, l.lineId])).toEqual([
      ["clone-0", null],
      ["clone-1", null],
    ]);
    expect(lines[1].productCode).toBe("DV-1");
  });

  it("dòng thiếu đơn giá quy về đơn giá từ tiền đang lưu", () => {
    const draft = createGarageCaseCloneDraft(
      caseDetail({
        services: [
          caseLine({
            quantity: 2,
            unitPrice: null,
            serviceAmount: 100_000,
            partsAmount: 50_000,
          }),
        ],
      }),
      NOW,
    );
    expect(draft.lines[0]).toMatchObject({ quantity: 2, unitPrice: 75_000 });
  });

  it("phiếu KGara: tiền gia công theo bút toán thành giá vốn của dòng mới", () => {
    const { lines } = createGarageCaseCloneDraft(
      caseDetail({
        origin: "KGARA_SYNC",
        services: [
          caseLine({
            productTypeCode: "DV",
            quantity: 2,
            partsCost: 0,
            isOutsourced: true,
            outsourceCost: 2_200_000,
          }),
        ],
      }),
      NOW,
    );
    expect(lines[0]).toMatchObject({ unitCost: 1_100_000, isOutsourced: true });
  });

  it("payload tạo phiếu gửi đủ hạng mục, không gửi mốc tiến độ", () => {
    const payload = buildGarageCaseCreatePayload(
      createGarageCaseCloneDraft(record, NOW),
    );
    expect(payload.services).toHaveLength(2);
    expect(payload.services?.map((s) => s.lineNumber)).toEqual([1, 2]);
    expect(payload).not.toHaveProperty("receivedAt");
    expect(payload).not.toHaveProperty("completedAt");
  });
});
