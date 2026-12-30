import { describe, expect, it } from "vitest";
import type { GarageCaseDetail } from "../../cases";
import {
  caseDetail,
  caseLineOf,
  quoteDetail,
} from "../garage-case-quote/mocks/garageQuote.fixture";
import {
  createGarageCaseQuoteDraft,
  type GarageCaseQuoteDraft,
} from "./garageCaseEntryQuote.helper";
import { computeGarageCaseEntrySummary } from "./garageCaseEntrySummary.helper";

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
