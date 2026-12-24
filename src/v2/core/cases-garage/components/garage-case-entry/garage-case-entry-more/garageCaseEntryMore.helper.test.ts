import { describe, expect, it } from "vitest";
import { caseDetail } from "../../garage-case-quote/mocks/garageQuote.fixture";
import {
  createEmptyGarageCaseHeaderDraft,
  type GarageCaseHeaderKey,
} from "../garageCaseEntryHeader.helper";
import { createEmptyGarageCaseQuoteDraft } from "../garageCaseEntryQuote.helper";
import { summarizeGarageCaseMore } from "./garageCaseEntryMore.helper";

const record = caseDetail({ origin: "NATIVE" });
const draft = {
  header: createEmptyGarageCaseHeaderDraft({
    licensePlate: "51A-123.45",
    vehicleBrandName: "Toyota",
  }),
  quote: { ...createEmptyGarageCaseQuoteDraft(), odometerKm: 0 },
};
const errors = (header: GarageCaseHeaderKey[]) => ({
  header,
  quote: [],
  lines: [],
});

describe("summarizeGarageCaseMore", () => {
  it("đếm ô đã có dữ liệu, kể cả số 0; không tính ô ở hàng đầu", () => {
    expect(summarizeGarageCaseMore(record, draft).count).toBe(2);
  });

  it("chỉ báo sai khi ô sai nằm trong Thông tin khác", () => {
    const invalid = (keys: GarageCaseHeaderKey[]) =>
      summarizeGarageCaseMore(record, draft, errors(keys)).invalid;
    expect(invalid(["licensePlate", "customerPhone"])).toBe(false);
    expect(invalid(["manufactureYear"])).toBe(true);
  });
});
