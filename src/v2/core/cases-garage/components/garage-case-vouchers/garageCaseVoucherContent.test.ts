import { describe, expect, it } from "vitest";
import {
  GARAGE_VOUCHER_PAYMENT_CONTENTS,
  GARAGE_VOUCHER_RECEIPT_CONTENTS,
} from "./garageCaseVoucherCatalog";
import { garageVoucherContentLabel } from "./garageCaseVoucherContent";

// t giả: trả về chính khóa để kiểm tra đúng nhánh được chọn.
const t = (key: string) => `T(${key})`;

describe("garageVoucherContentLabel", () => {
  it("đổi nhãn các mục KH/BH và hoa hồng (HH là Hoa hồng)", () => {
    expect(garageVoucherContentLabel(t, "1. KH thanh toán")).toBe(
      "T(v2.garageCaseVouchers.form.contentLabel.customerPays)",
    );
    expect(garageVoucherContentLabel(t, "3. BH thanh toán")).toBe(
      "T(v2.garageCaseVouchers.form.contentLabel.insurancePays)",
    );
    expect(garageVoucherContentLabel(t, "6.1. HH môi giới")).toBe(
      "T(v2.garageCaseVouchers.form.contentLabel.brokerCommission)",
    );
  });

  it("giữ nguyên HHBH (không mở rộng) và các mục không có trong bảng", () => {
    const plain = (key: string) => key;
    expect(garageVoucherContentLabel(plain, "4. HHBH")).toBe("4. HHBH");
    expect(garageVoucherContentLabel(plain, "2. Tất toán")).toBe("2. Tất toán");
    expect(garageVoucherContentLabel(plain, "13. Khác")).toBe("13. Khác");
  });

  it("rỗng hoặc null trả về chuỗi rỗng", () => {
    expect(garageVoucherContentLabel(t, "")).toBe("");
    expect(garageVoucherContentLabel(t, null)).toBe("");
    expect(garageVoucherContentLabel(t, undefined)).toBe("");
  });

  it("mọi giá trị trong danh mục đều có nhãn (không rơi về chuỗi lưu ngoài ý muốn)", () => {
    const changed = [
      "1. KH thanh toán",
      "3. BH thanh toán",
      "5. HH Bán hàng",
      "6. HH Xưởng",
      "6.1. HH môi giới",
      "6.2. HH giám định viên",
      "6.3. HH chung",
    ];
    for (const value of changed) {
      expect(garageVoucherContentLabel(t, value)).toMatch(/^T\(/);
    }
    for (const value of [
      ...GARAGE_VOUCHER_RECEIPT_CONTENTS,
      ...GARAGE_VOUCHER_PAYMENT_CONTENTS,
    ]) {
      expect(garageVoucherContentLabel(t, value)).toBeTruthy();
    }
  });
});
