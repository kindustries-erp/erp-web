import { describe, expect, it } from "vitest";
import type { GarageCaseDetail } from "../../cases";
import {
  caseDetail,
  caseLineOf,
  quoteDetail,
} from "../garage-case-quote/mocks/garageQuote.fixture";
import {
  buildGarageCaseQuotePayload,
  createGarageCaseQuoteDraft,
  type GarageCaseQuoteDraft,
} from "./garageCaseEntryQuote.helper";
import { computeGarageCaseEntrySummary } from "./garageCaseEntrySummary.helper";
import {
  hasStaleKgaraSplit,
  refreshStaleKgaraQuote,
} from "./garageCaseKgaraPricing.helper";

/** Phiếu KGara xe thường: dòng 0%, thuế 8% ghi ở đầu phiếu. */
const kgara = (patch: Partial<GarageCaseDetail> = {}) =>
  caseDetail({
    origin: "KGARA_SYNC",
    services: [caseLineOf(5_550_000)],
    quoteDetail: quoteDetail({ discountRate: 0, discountAmount: 0 }),
    totalAmountWithTax: 5_994_000,
    vatAmount: 444_000,
    insurerReceivableAmount: 0,
    customerReceivableAmount: 5_994_000,
    ...patch,
  });
const summary = (
  record: GarageCaseDetail,
  patch: Partial<GarageCaseQuoteDraft> = {},
  [preTax, withTax] = [5_550_000, 5_550_000],
) =>
  computeGarageCaseEntrySummary(
    record,
    { ...createGarageCaseQuoteDraft(record), ...patch },
    preTax,
    withTax,
  );

describe("tiền phiếu KGara trên form (khớp recomputeSyncedCaseTotals của erp-api)", () => {
  it("chưa đổi gì: hiện tổng và thuế đang lưu dù dòng để 0%", () => {
    expect(summary(kgara())).toMatchObject({
      totalWithTax: 5_994_000,
      totalTax: 444_000,
    });
  });

  it("đổi chiết khấu: giữ thuế suất đầu phiếu", () => {
    expect(summary(kgara(), { discountRate: 10 })).toMatchObject({
      totalWithTax: 5_394_600,
      totalTax: 399_600,
    });
  });

  it("dòng nhập thuế thì theo thuế của dòng", () => {
    expect(summary(kgara(), {}, [1_000_000, 1_100_000])).toMatchObject({
      totalWithTax: 1_100_000,
      totalTax: 100_000,
    });
  });

  it("tổng đã sửa đè: thuế suất lấy theo số KGara gốc", () => {
    const record = kgara({
      totalAmountWithTax: 3_510_000,
      vatAmount: 0,
      sourceValues: {
        totalAmountWithTax: "5994000.00",
        vatAmount: "444000.00",
      },
    });
    expect(summary(record, { discountRate: 10 }).totalWithTax).toBe(5_394_600);
  });

  it("KGara đã trừ hoa hồng chung khỏi phần khách trả: giữ khoản trừ", () => {
    const record = kgara({ customerReceivableAmount: 5_494_000 });
    const s = summary(record, {
      isInsuranceVehicle: true,
      wantsInvoice: true,
      deductibleAmount: 1_000_000,
    });
    expect(s).toMatchObject({
      totalWithTax: 5_994_000,
      insurerAfterTax: 4_914_000,
      customerAfterTax: 580_000,
    });
  });
});

describe("phiếu KGara còn số cũ lệch (sửa báo giá trước khi server biết tính lại)", () => {
  /** Như GR-PDV2612-0032: đã bật bảo hiểm, chiết khấu 10%, chế tài 1 triệu nhưng BH trả đang lưu là 0. */
  const stale = (patch: Partial<GarageCaseDetail> = {}) =>
    kgara({
      services: [caseLineOf(3_250_000, 8)],
      quoteDetail: quoteDetail({
        isInsuranceVehicle: true,
        wantsInvoice: true,
        discountRate: 10,
        discountAmount: null,
        penaltyAmount: 1_000_000,
      }),
      totalAmountWithTax: 3_510_000,
      sourceValues: { totalAmountWithTax: "5994000.00", quoteDetail: {} },
      ...patch,
    });
  const lines: [number, number] = [3_250_000, 3_510_000];
  const toggled = (record: GarageCaseDetail) => {
    const saved = createGarageCaseQuoteDraft(record);
    const off = refreshStaleKgaraQuote(record, saved, {
      ...saved,
      isInsuranceVehicle: false,
    });
    return refreshStaleKgaraQuote(record, off, {
      ...off,
      isInsuranceVehicle: true,
    });
  };

  it("tắt rồi bật lại bảo hiểm: tính lại BH trả và có `quote` để gửi khi lưu", () => {
    const record = stale();
    const draft = toggled(record);
    expect(
      computeGarageCaseEntrySummary(record, draft, ...lines),
    ).toMatchObject({
      totalWithTax: 3_159_000,
      totalTax: 234_000,
      insurerAfterTax: 2_079_000,
      customerAfterTax: 1_080_000,
    });
    expect(buildGarageCaseQuotePayload(record, draft)).toEqual({
      insuranceSplitWithTax: true,
    });
  });

  it("chưa chạm vào tiền: giữ số đang lưu, không gửi gì thêm", () => {
    const record = stale();
    const saved = createGarageCaseQuoteDraft(record);
    const next = { ...saved, brokerName: "Bình" };
    expect(refreshStaleKgaraQuote(record, saved, next)).toBe(next);
    expect(summary(record, {}, lines).insurerAfterTax).toBe(0);
  });

  it.each([
    [
      "số đã khớp",
      {
        customerReceivableAmount: 3_510_000,
        sourceValues: {
          totalAmountWithTax: "5994000.00",
          customerReceivableAmount: "5994000.00",
          quoteDetail: {},
        },
      },
    ],
    ["chưa sửa trên V2", { sourceValues: {} }],
    ["phiếu ERP", { origin: "NATIVE" as const }],
  ])("%s: không coi là lệch, tắt bật không đổi gì", (_name, patch) => {
    const record = stale(patch);
    expect(hasStaleKgaraSplit(record)).toBe(false);
    expect(
      buildGarageCaseQuotePayload(record, toggled(record)),
    ).toBeUndefined();
  });

  it("khoản lệch là hoa hồng chung của KGara: không coi là lệch", () => {
    const record = stale({
      totalAmountWithTax: 5_994_000,
      customerReceivableAmount: 5_494_000,
      sourceValues: { quoteDetail: {} },
    });
    expect(hasStaleKgaraSplit(record)).toBe(false);
  });
});
