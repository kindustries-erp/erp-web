import { describe, expect, it } from "vitest";
import {
  formatCommissionVoucherWarning,
  getCommissionVoucherWarning,
  getPaymentContentUsageHint,
} from "./garageCashflowDrawer.commissionWarning";
import { findGarageVoucherViolation } from "../../../utils/garageCashflowVoucherRules";
import {
  GARAGE_PAYMENT_CONTENTS,
  getGarageContentsForType,
} from "../../../utils/garageCashflowCatalog";
import { getPaymentContentSelectOptions } from "../../molecules/payment-content-combobox/PaymentContentCombobox";
import type { GarageCashflowVoucher } from "../../../api/garageCashflowApi";

const BROKER = "6.1. HH môi giới";
const OUTSIDE = "12. Chi ngoài phiếu dịch vụ";
const t = (_key: string, fallback?: string) => fallback ?? "";
const state = {
  voucherType: "PAYMENT",
  paymentStatus: "PAID",
  paymentContent: BROKER,
  paymentMethod: "Tiền mặt",
  caseId: "case-1",
  amount: 2000000,
};
const statuses = [{ voucherContent: BROKER, amount: 3000000, paid: 1500000 }];

describe("nội dung chi hoa hồng và ngoài phiếu", () => {
  it("danh mục chi đúng thứ tự và ô chọn có đủ mọi nội dung", () => {
    const at = GARAGE_PAYMENT_CONTENTS.indexOf("6. HH Xưởng");
    expect(GARAGE_PAYMENT_CONTENTS.slice(at + 1, at + 4)).toEqual([
      BROKER,
      "6.2. HH giám định viên",
      "6.3. HH chung",
    ]);
    expect(
      getPaymentContentSelectOptions("PAYMENT").map((o) => o.value),
    ).toEqual(getGarageContentsForType("PAYMENT"));
  });

  it.each([BROKER, "6.2. HH giám định viên", "6.3. HH chung", OUTSIDE])(
    "%s bắt buộc gắn phiếu dịch vụ, ghi chú không thay được",
    (paymentContent) => {
      expect(
        findGarageVoucherViolation({
          ...state,
          paymentContent,
          caseId: "",
          note: "lý do",
        }),
      ).toEqual({ code: "caseLinked", content: paymentContent });
    },
  );

  it("cảnh báo khi chi vượt số hoa hồng còn lại", () => {
    expect(getCommissionVoucherWarning(state, statuses)).toEqual({
      code: "over",
      remaining: 1500000,
    });
    expect(
      getCommissionVoucherWarning({ ...state, amount: 1500000 }, statuses),
    ).toBeNull();
  });

  it("sửa phiếu đã chi thì không tính số của chính nó vào đã trả", () => {
    const stored = {
      ...state,
      amount: 1500000,
    } as unknown as GarageCashflowVoucher;
    expect(
      getCommissionVoucherWarning(
        { ...state, amount: 3000000 },
        statuses,
        stored,
      ),
    ).toBeNull();
  });

  it("cảnh báo khi phiếu dịch vụ không có khoản hoa hồng đó", () => {
    const warning = getCommissionVoucherWarning(state, []);
    expect(warning).toEqual({ code: "missing", content: BROKER });
    expect(formatCommissionVoucherWarning(warning!, t)).toContain(BROKER);
  });

  it("không cảnh báo khi chưa có số liệu, phiếu hủy hoặc nội dung khác", () => {
    expect(getCommissionVoucherWarning(state, undefined)).toBeNull();
    expect(
      getCommissionVoucherWarning({ ...state, paymentStatus: "CANCELLED" }, []),
    ).toBeNull();
    expect(
      getCommissionVoucherWarning({ ...state, paymentContent: OUTSIDE }, []),
    ).toBeNull();
  });

  it("gợi ý dùng cho nội dung 12 và HH chung", () => {
    expect(getPaymentContentUsageHint(OUTSIDE, t)).toContain("giá vốn");
    expect(getPaymentContentUsageHint("6.3. HH chung", t)).toContain(
      "không trừ công nợ",
    );
    expect(getPaymentContentUsageHint(BROKER, t)).toBeUndefined();
  });
});
