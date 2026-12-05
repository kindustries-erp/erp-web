import { describe, expect, it } from "vitest";
import { V2SectionStatus } from "@/v2/shared/components/molecules/v2-section-nav";
import {
  createGarageVoucherDraft,
  type GarageCaseVoucherDraft,
} from "../garageCaseVoucherDraft.helper";
import { GarageVoucherNavKey as K } from "./GarageCaseVoucherForm.nav";
import { garageVoucherSectionStates } from "./GarageCaseVoucherForm.status";

const E = V2SectionStatus.EMPTY;
const P = V2SectionStatus.PARTIAL;
const C = V2SectionStatus.COMPLETE;
const X = V2SectionStatus.ERROR;

const draft = (over: Partial<GarageCaseVoucherDraft> = {}) => ({
  ...createGarageVoucherDraft({ caseCode: "" }, "PAYMENT", "2026-12-05"),
  partnerName: "",
  licensePlate: "",
  ...over,
});
const statuses = (s: ReturnType<typeof garageVoucherSectionStates>) =>
  Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v.status]));

describe("garageVoucherSectionStates", () => {
  it("phiếu chi mới: mọi nhóm chưa có thông tin", () => {
    const s = garageVoucherSectionStates({
      draft: draft(),
      errors: {},
      transfer: { required: { bank: false, accountNumber: false } },
    });
    expect(statuses(s)).toEqual({
      [K.INFO]: E,
      [K.PARTNER]: E,
      [K.TRANSFER]: E,
      [K.ATTACHMENTS]: E,
      [K.NOTE]: E,
    });
  });

  it("Thông tin phiếu: có số tiền là chưa đủ (thiếu nội dung), đủ cả hai là đã có", () => {
    const partial = garageVoucherSectionStates({
      draft: draft({ amount: 1000 }),
      errors: {},
    })[K.INFO];
    expect(partial).toEqual({
      status: P,
      missing: ["paymentContent"],
      progress: 0.5,
    });
    expect(
      garageVoucherSectionStates({
        draft: draft({ amount: 1000, paymentContent: "13. Khác" }),
        errors: {},
      })[K.INFO].status,
    ).toBe(C);
  });

  it("Chuyển khoản: phiếu chi có ngân hàng thiếu số TK là chưa đủ; phiếu thu chọn tài khoản công ty là đã có", () => {
    expect(
      garageVoucherSectionStates({
        draft: draft(),
        errors: {},
        transfer: { required: { bank: true, accountNumber: false } },
      })[K.TRANSFER],
    ).toEqual({ status: P, missing: ["accountNumber"], progress: 0.5 });
    expect(
      garageVoucherSectionStates({
        draft: draft({ voucherType: "RECEIPT" }),
        errors: {},
        transfer: { required: { companyAccount: true } },
      })[K.TRANSFER].status,
    ).toBe(C);
  });

  it("Đối tượng: dòng phiếu DV chưa đủ là chưa đủ; có tên hoặc phiếu DV là đã có", () => {
    const base = { draft: draft(), errors: {} };
    expect(
      garageVoucherSectionStates({
        ...base,
        splits: [{ caseId: "c1", amount: null }],
      })[K.PARTNER],
    ).toEqual({ status: P, missing: ["caseRow"] });
    expect(
      garageVoucherSectionStates({
        ...base,
        splits: [{ caseId: "c1", amount: 500 }],
      })[K.PARTNER].status,
    ).toBe(C);
    expect(
      garageVoucherSectionStates({
        draft: draft({ partnerName: "Anh Tú" }),
        errors: {},
      })[K.PARTNER].status,
    ).toBe(C);
  });

  it("đính kèm và ghi chú: có giá trị là đã có", () => {
    const s = garageVoucherSectionStates({
      draft: draft({ note: "chứng từ kèm" }),
      errors: {},
      attachmentCount: 2,
    });
    expect(s[K.ATTACHMENTS].status).toBe(C);
    expect(s[K.NOTE].status).toBe(C);
  });

  it("lỗi đè lên trạng thái khác: lỗi ô, lỗi cấn trừ, số TK sai", () => {
    const s = garageVoucherSectionStates({
      draft: draft({ amount: 1000, paymentContent: "x" }),
      errors: { amount: "tooLarge", note: "tooLong" },
      splitError: "OVER_TOTAL",
      transfer: { required: { bank: true, accountNumber: true }, error: true },
    });
    expect(statuses(s)).toMatchObject({
      [K.INFO]: X,
      [K.PARTNER]: X,
      [K.TRANSFER]: X,
      [K.NOTE]: X,
      [K.ATTACHMENTS]: E,
    });
  });
});
