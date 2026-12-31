import { describe, expect, it } from "vitest";
import {
  caseDetail,
  caseLine,
  caseLineOf,
  quoteDetail,
} from "../garage-case-quote/mocks/garageQuote.fixture";
import {
  buildGarageCaseCreatePayload,
  buildGarageCaseEntrySavePlan,
  createGarageCaseEntryDraft,
  createNewGarageCaseEntryDraft,
  isGarageCaseEntryPlanEmpty,
  type GarageCaseEntryDraft,
} from "./garageCaseEntryDraft.helper";
import {
  applyGarageCaseLinesChange,
  computeGarageCaseInvoiceSplit,
} from "./garageCaseEntryInvoice.helper";
import { createGarageCaseQuoteDraft } from "./garageCaseEntryQuote.helper";

const withTax = (draft: GarageCaseEntryDraft, taxRate: number | null) =>
  applyGarageCaseLinesChange(
    draft,
    draft.lines.map((l) => ({ ...l, taxRate })),
  );
const turn = (draft: GarageCaseEntryDraft, wantsInvoice: boolean) => ({
  ...draft,
  quote: { ...draft.quote, wantsInvoice },
});
const recordOf = (
  origin: "NATIVE" | "KGARA_SYNC",
  taxRate: number | null,
  wantsInvoice?: boolean,
) =>
  caseDetail({
    origin,
    services: [caseLine({ taxRate })],
    quoteDetail: quoteDetail({ wantsInvoice }),
  });

describe("tự bật Xuất hóa đơn", () => {
  it("có dòng nhập thuế thì bật; thuế 0 hoặc trống thì không", () => {
    const draft = createNewGarageCaseEntryDraft();
    expect(draft.quote.wantsInvoice).toBe(false);
    expect(withTax(draft, 0).quote.wantsInvoice).toBe(false);
    expect(withTax(draft, 8).quote.wantsInvoice).toBe(true);
  });

  it("người dùng tắt thì sửa dòng khác không bật lại; bỏ thuế không tự tắt", () => {
    const taxed = withTax(createNewGarageCaseEntryDraft(), 8);
    expect(withTax(turn(taxed, false), 10).quote.wantsInvoice).toBe(false);
    expect(withTax(taxed, null).quote.wantsInvoice).toBe(true);
  });
});

describe("gửi wantsInvoice khi lưu", () => {
  it("tạo phiếu: bật thì gửi true; có thuế mà tắt thì gửi false", () => {
    const taxed = withTax(createNewGarageCaseEntryDraft(), 8);
    expect(buildGarageCaseCreatePayload(taxed).quote).toEqual({
      wantsInvoice: true,
    });
    expect(buildGarageCaseCreatePayload(turn(taxed, false)).quote).toEqual({
      wantsInvoice: false,
    });
  });

  it.each(["NATIVE", "KGARA_SYNC"] as const)(
    "%s: chưa lưu lựa chọn, mở sửa không đổi gì thì không gửi",
    (origin) => {
      const record = recordOf(origin, 8);
      const draft = createGarageCaseEntryDraft(record);
      expect(draft.quote.wantsInvoice).toBe(true);
      expect(
        isGarageCaseEntryPlanEmpty(buildGarageCaseEntrySavePlan(record, draft)),
      ).toBe(true);
    },
  );

  it("bỏ thuế nhưng vẫn muốn xuất hóa đơn thì gửi true để không mất lựa chọn", () => {
    const record = recordOf("NATIVE", 8);
    const draft = withTax(createGarageCaseEntryDraft(record), null);
    expect(buildGarageCaseEntrySavePlan(record, draft).quote).toEqual({
      wantsInvoice: true,
    });
  });

  it("thêm thuế: phiếu ERP lưu lựa chọn, phiếu KGara không gửi quote (tránh khóa báo giá khỏi đồng bộ)", () => {
    const plan = (origin: "NATIVE" | "KGARA_SYNC") => {
      const record = recordOf(origin, null);
      return buildGarageCaseEntrySavePlan(
        record,
        withTax(createGarageCaseEntryDraft(record), 8),
      );
    };
    expect(plan("NATIVE").quote).toEqual({ wantsInvoice: true });
    expect(plan("KGARA_SYNC").quote).toBeUndefined();
  });

  it("đã lưu tắt dù có thuế: mở lại vẫn tắt, bật lại thì gửi true", () => {
    const record = recordOf("NATIVE", 8, false);
    const draft = createGarageCaseEntryDraft(record);
    expect(draft.quote.wantsInvoice).toBe(false);
    expect(
      buildGarageCaseEntrySavePlan(record, turn(draft, true)).quote,
    ).toEqual({ wantsInvoice: true });
  });

  it("bật xe bảo hiểm trên phiếu ERP chưa lưu lựa chọn: gửi wantsInvoice true để server tính thuế phần chia", () => {
    const record = recordOf("NATIVE", 8);
    const draft = createGarageCaseEntryDraft(record);
    const insured = {
      ...draft,
      quote: { ...draft.quote, isInsuranceVehicle: true },
    };
    expect(buildGarageCaseEntrySavePlan(record, insured).quote).toMatchObject({
      isInsuranceVehicle: true,
      wantsInvoice: true,
    });
  });

  it("phiếu KGara bật xe bảo hiểm: gửi wantsInvoice true", () => {
    const record = recordOf("KGARA_SYNC", 8);
    const draft = createGarageCaseEntryDraft(record);
    const insured = {
      ...draft,
      quote: { ...draft.quote, isInsuranceVehicle: true },
    };
    expect(buildGarageCaseEntrySavePlan(record, insured).quote).toMatchObject({
      isInsuranceVehicle: true,
      wantsInvoice: true,
    });
  });

  it("phiếu KGara đang là xe bảo hiểm, dòng có thuế, chưa lưu lựa chọn: bấm Lưu là gửi true; đã lưu thì thôi", () => {
    const insuredRecord = (wantsInvoice?: boolean) =>
      caseDetail({
        origin: "KGARA_SYNC",
        services: [caseLine({ taxRate: 8 })],
        quoteDetail: quoteDetail({ isInsuranceVehicle: true, wantsInvoice }),
      });
    const plan = (record: ReturnType<typeof insuredRecord>) =>
      buildGarageCaseEntrySavePlan(record, createGarageCaseEntryDraft(record));
    expect(plan(insuredRecord()).quote).toEqual({ wantsInvoice: true });
    expect(isGarageCaseEntryPlanEmpty(plan(insuredRecord(true)))).toBe(true);
  });
});

describe("tách tiền hóa đơn khách hàng và bảo hiểm", () => {
  const PRE_TAX = 10_850_000;
  const WITH_TAX = 11_718_000;
  const expected = {
    customer: { preTax: 4_679_500, tax: 374_360, afterTax: 5_053_860 },
    insurer: { preTax: 5_085_500, tax: 406_840, afterTax: 5_492_340 },
  };

  it.each(["KGARA_SYNC", "NATIVE"] as const)(
    "%s: thuế chia theo phần của từng bên, không dồn hết sang khách",
    (origin) => {
      const record = caseDetail({
        origin,
        services: [caseLineOf(PRE_TAX, 8)],
        totalAmountWithTax: 10_546_200,
        vatAmount: 781_200,
        insurerReceivableAmount: 5_492_340,
        customerReceivableAmount: 5_053_860,
        quoteDetail: quoteDetail({
          isInsuranceVehicle: true,
          wantsInvoice: true,
          preTaxAmount: PRE_TAX,
          goodsTotalAmount: 9_765_000,
          discountRate: 10,
          discountAmount: 1_085_000,
          deductibleAmount: 2_500_000,
          penaltyAmount: 2_179_500,
          generalCommissionAmount: 0,
        }),
      });
      expect(
        computeGarageCaseInvoiceSplit(
          record,
          createGarageCaseQuoteDraft(record),
          PRE_TAX,
          WITH_TAX,
          true,
        ),
      ).toMatchObject(expected);
    },
  );
});
