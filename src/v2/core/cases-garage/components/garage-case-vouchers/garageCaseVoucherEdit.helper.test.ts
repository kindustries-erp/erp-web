import { describe, expect, it } from "vitest";
import { GARAGE_VOUCHER_DEFAULT_METHOD } from "./garageCaseVoucherCatalog";
import { validateGarageVoucherDraft } from "./garageCaseVoucherDraft.helper";
import {
  garageVoucherDraftFromRecord,
  toGarageVoucherUpdatePayload,
} from "./garageCaseVoucherEdit.helper";

const record = {
  voucherType: "RECEIPT" as const,
  amount: 500000,
  transDate: "2026-11-30T00:00:00.000Z",
  payerType: "BH",
  paymentMethod: "Phương thức lạ",
  partnerName: null,
  paymentContent: "Nội dung cũ V1",
  note: null,
  licensePlate: "51A-1",
};

describe("garageCaseVoucherEdit.helper", () => {
  it("phiếu đã lưu → form sửa; hình thức lạ về mặc định, ngày cắt YYYY-MM-DD", () => {
    expect(garageVoucherDraftFromRecord(record)).toEqual({
      voucherType: "RECEIPT",
      amount: 500000,
      transDate: "2026-11-30",
      payerType: "BH",
      paymentMethod: GARAGE_VOUCHER_DEFAULT_METHOD,
      partnerName: "",
      paymentContent: "Nội dung cũ V1",
      note: "",
      licensePlate: "51A-1",
    });
  });

  it("nội dung cũ ngoài danh mục vẫn hợp lệ khi sửa, nội dung lạ khác thì không", () => {
    const draft = garageVoucherDraftFromRecord(record);
    expect(validateGarageVoucherDraft(draft, "Nội dung cũ V1")).toEqual({});
    expect(validateGarageVoucherDraft(draft).paymentContent).toBe("invalid");
  });

  it("body sửa không có loại phiếu, có biển số", () => {
    const body = toGarageVoucherUpdatePayload(
      garageVoucherDraftFromRecord(record),
    );
    expect(body).not.toHaveProperty("voucherType");
    expect(body).toMatchObject({ amount: 500000, licensePlate: "51A-1" });
  });
});
