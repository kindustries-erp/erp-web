import { describe, expect, it, vi } from "vitest";
import type { GarageCaseEntryDraft } from "@/v2/core/cases-garage";
import {
  buildCreateConfigPayload,
  buildCreatePayload,
  EMPTY_CONFIG,
} from "./garageCaseCreatePayload.helper";

vi.mock("@/v2/core/cases-garage", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  buildGarageCaseCreatePayload: () => ({ licensePlate: "51A-1" }),
}));

const draft = {
  header: {},
  quote: {},
  lines: [],
} as unknown as GarageCaseEntryDraft;

describe("buildCreatePayload", () => {
  it("không nhập mã: không gửi caseCode để server cấp số kế tiếp", () => {
    const payload = buildCreatePayload({
      draft,
      caseCode: "  ",
      config: EMPTY_CONFIG,
    });
    expect(payload).not.toHaveProperty("caseCode");
    expect(payload).not.toHaveProperty("categoryId");
  });

  it("gửi kèm phân loại và mã tự nhập (đã cắt khoảng trắng)", () => {
    const payload = buildCreatePayload({
      draft,
      caseCode: " GR-PDV2612-0100 ",
      config: { ...EMPTY_CONFIG, categoryId: "cat-oj" },
    });
    expect(payload.caseCode).toBe("GR-PDV2612-0100");
    expect(payload.categoryId).toBe("cat-oj");
  });
});

describe("buildCreateConfigPayload", () => {
  it("chưa tải tùy chọn: chỉ gửi mục đã đổi", () => {
    expect(
      buildCreateConfigPayload(
        { ...EMPTY_CONFIG, categoryId: "c1", internalNotes: " ghi chú " },
        undefined,
      ),
    ).toEqual({ categoryId: "c1", internalNotes: "ghi chú" });
  });
});
