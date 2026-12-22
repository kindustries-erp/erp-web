import { describe, expect, it } from "vitest";
import {
  caseDetail,
  quoteDetail,
} from "../garage-case-quote/mocks/garageQuote.fixture";
import {
  applyGarageCaseQuoteChange,
  buildGarageCaseQuotePayload,
  createEmptyGarageCaseQuoteDraft,
  createGarageCaseQuoteDraft,
  garageCaseQuoteDiscountAmount,
  garageCaseQuoteRateBase,
  validateGarageCaseQuoteDraft,
} from "./garageCaseEntryQuote.helper";

const native = caseDetail({
  origin: "NATIVE",
  insurerReceivableAmount: 150_000,
  quoteDetail: quoteDetail({
    isInsuranceVehicle: true,
    driverName: "An",
    discountRate: null,
    discountAmount: 50_000,
    deductibleAmount: 20_000,
  }),
});

describe("createGarageCaseQuoteDraft", () => {
  it("lấy field nhập từ quoteDetail và BH trả từ cột của phiếu", () => {
    const draft = createGarageCaseQuoteDraft(native);
    expect(draft).toMatchObject({
      isInsuranceVehicle: true,
      driverName: "An",
      taxCode: "",
      discountAmount: 50_000,
      insurerReceivableAmount: 150_000,
      deductibleAmount: 20_000,
    });
  });

  it("có tỷ lệ chiết khấu thì để trống số tiền", () => {
    const draft = createGarageCaseQuoteDraft(
      caseDetail({ quoteDetail: quoteDetail({ discountRate: 10 }) }),
    );
    expect(draft.discountRate).toBe(10);
    expect(draft.discountAmount).toBeNull();
  });

  it("chưa có báo giá: nháp trống", () => {
    expect(
      createGarageCaseQuoteDraft(caseDetail({ quoteDetail: null })),
    ).toEqual(createEmptyGarageCaseQuoteDraft());
  });
});

describe("applyGarageCaseQuoteChange", () => {
  it("chiết khấu % và số tiền loại trừ nhau", () => {
    const base = createEmptyGarageCaseQuoteDraft();
    const byRate = applyGarageCaseQuoteChange(
      { ...base, discountAmount: 1000 },
      "discountRate",
      10,
    );
    expect(byRate).toMatchObject({ discountRate: 10, discountAmount: null });
    const byAmount = applyGarageCaseQuoteChange(byRate, "discountAmount", 2000);
    expect(byAmount).toMatchObject({
      discountRate: null,
      discountAmount: 2000,
    });
  });

  it("bật Xe bảo hiểm tự động bật Xuất hóa đơn và không cho bỏ tick Xuất hóa đơn khi đang bật bảo hiểm", () => {
    const base = createEmptyGarageCaseQuoteDraft();
    const insured = applyGarageCaseQuoteChange(
      base,
      "isInsuranceVehicle",
      true,
    );
    expect(insured).toMatchObject({
      isInsuranceVehicle: true,
      wantsInvoice: true,
    });
    const triedUncheck = applyGarageCaseQuoteChange(
      insured,
      "wantsInvoice",
      false,
    );
    expect(triedUncheck.wantsInvoice).toBe(true);
    const turnedOff = applyGarageCaseQuoteChange(
      insured,
      "isInsuranceVehicle",
      false,
    );
    expect(turnedOff.isInsuranceVehicle).toBe(false);
    expect(
      applyGarageCaseQuoteChange(turnedOff, "wantsInvoice", false).wantsInvoice,
    ).toBe(false);
  });
});

describe("buildGarageCaseQuotePayload", () => {
  it("phiếu mới: chỉ gửi ô có giá trị; không nhập gì thì không gửi", () => {
    const empty = createEmptyGarageCaseQuoteDraft();
    expect(buildGarageCaseQuotePayload(undefined, empty)).toBeUndefined();
    expect(
      buildGarageCaseQuotePayload(undefined, {
        ...empty,
        driverName: " An ",
        odometerKm: 1200,
      }),
    ).toEqual({ driverName: "An", odometerKm: 1200 });
  });

  it("sửa: chỉ ô đổi, xóa trống là null", () => {
    const draft = createGarageCaseQuoteDraft(native);
    expect(
      buildGarageCaseQuotePayload(native, {
        ...draft,
        driverName: "",
        brokerCommissionAmount: 10_000,
      }),
    ).toEqual({ driverName: null, brokerCommissionAmount: 10_000 });
    expect(buildGarageCaseQuotePayload(native, draft)).toBeUndefined();
  });

  it("tắt xe bảo hiểm: gửi cờ và xóa các ô chỉ dành cho xe bảo hiểm", () => {
    const draft = createGarageCaseQuoteDraft(native);
    expect(
      buildGarageCaseQuotePayload(native, {
        ...draft,
        isInsuranceVehicle: false,
      }),
    ).toEqual({
      isInsuranceVehicle: false,
      insurerReceivableAmount: null,
      deductibleAmount: null,
    });
  });

  it("phiếu KGara: vẫn gửi phần báo giá thay đổi để override", () => {
    const sync = caseDetail({ origin: "KGARA_SYNC" });
    expect(
      buildGarageCaseQuotePayload(sync, {
        ...createGarageCaseQuoteDraft(sync),
        isInsuranceVehicle: true,
        assessorName: "Minh",
        brokerCommissionAmount: 25_000,
      }),
    ).toEqual({
      isInsuranceVehicle: true,
      assessorName: "Minh",
      brokerCommissionAmount: 25_000,
    });
  });
});

describe("validateGarageCaseQuoteDraft", () => {
  it("báo ô sai: % ngoài 0–100, số âm, km lẻ; ô ẩn của xe không bảo hiểm bỏ qua", () => {
    const draft = {
      ...createEmptyGarageCaseQuoteDraft(),
      discountRate: 120,
      externalPartsCost: -1,
      odometerKm: 1.5,
      insurerReceivableAmount: -5,
    };
    expect(validateGarageCaseQuoteDraft(draft)).toEqual([
      "discountRate",
      "externalPartsCost",
      "odometerKm",
    ]);
  });
  it("xe bảo hiểm bắt buộc Bên bảo hiểm (chỉ khoảng trắng coi như trống)", () => {
    const draft = {
      ...createEmptyGarageCaseQuoteDraft(),
      isInsuranceVehicle: true,
      insurerName: "  ",
    };
    expect(validateGarageCaseQuoteDraft(draft)).toEqual(["insurerName"]);
    expect(
      validateGarageCaseQuoteDraft({ ...draft, insurerName: "Bảo Việt" }),
    ).toEqual([]);
    expect(
      validateGarageCaseQuoteDraft({ ...draft, isInsuranceVehicle: false }),
    ).toEqual([]);
  });

  it("payload gửi insurerName khi là xe bảo hiểm; tắt xe bảo hiểm thì không gửi tên", () => {
    const on = {
      ...createEmptyGarageCaseQuoteDraft(),
      isInsuranceVehicle: true,
      insurerName: " Bảo Việt ",
    };
    expect(buildGarageCaseQuotePayload(undefined, on)).toMatchObject({
      isInsuranceVehicle: true,
      insurerName: "Bảo Việt",
    });
    expect(
      buildGarageCaseQuotePayload(undefined, {
        ...on,
        isInsuranceVehicle: false,
      }),
    ).toBeUndefined();
  });

  it("tiền chiết khấu: có % thì suy ra từ thành tiền trước thuế, không thì lấy số nhập", () => {
    expect(
      garageCaseQuoteDiscountAmount(
        { discountRate: 10, discountAmount: null },
        1_234_567,
      ),
    ).toBe(123_456.7);
    expect(
      garageCaseQuoteDiscountAmount(
        { discountRate: null, discountAmount: 5000 },
        1_000_000,
      ),
    ).toBe(5000);
    expect(
      garageCaseQuoteDiscountAmount(
        { discountRate: null, discountAmount: null },
        1_000_000,
      ),
    ).toBeNull();
  });
  it("số gốc tính % hoa hồng: sau chiết khấu, xe BH trừ tiếp K.Trừ BH và CP chế tài (như KGara)", () => {
    const base = {
      ...createEmptyGarageCaseQuoteDraft(),
      discountAmount: 6_680_000,
      deductibleAmount: 500_000,
      penaltyAmount: 5_952_000,
    };
    expect(garageCaseQuoteRateBase(base, 66_200_000)).toBe(59_520_000);
    expect(
      garageCaseQuoteRateBase(
        { ...base, isInsuranceVehicle: true },
        66_200_000,
      ),
    ).toBe(53_068_000);
  });
});
