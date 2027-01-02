import { describe, expect, it } from "vitest";
import { sampleLine, samplePayments, sampleSlip } from "../test/payroll.data";
import {
  addToDraft,
  draftOfItems,
  matchError,
  slipsToSend,
  viDate,
} from "./settlement.rules";

describe("phiếu lương và khớp chi", () => {
  it("đếm phiếu cần gửi: bỏ phiếu còn đúng và phiếu đang khiếu nại", () => {
    const lines = ["moi", "doi", "dung", "khieunai"].map((employeeId) =>
      sampleLine({ employeeId }),
    );
    const slips = [
      sampleSlip({ employeeId: "doi", stale: true }),
      sampleSlip({ employeeId: "dung" }),
      sampleSlip({ employeeId: "khieunai", stale: true, status: "DISPUTED" }),
    ];
    expect(slipsToSend(lines, slips)).toBe(2);
  });

  it("chọn thêm người thì lấy phần còn thiếu, không quá tiền còn lại của phiếu chi", () => {
    const [an, binh] = samplePayments().lines;
    const one = addToDraft({}, an, 20_000_000);
    expect(one).toEqual({ l1: 15_260_241 });
    expect(addToDraft(one, binh, 20_000_000)).toEqual({
      l1: 15_260_241,
      l2: 4_739_759,
    });
  });

  it("chặn để trống, vượt phiếu chi, vượt phần còn thiếu", () => {
    const { lines } = samplePayments();
    expect(matchError({}, lines, 10)).toBe("empty");
    expect(matchError({ l1: null }, lines, 10)).toBe("empty");
    expect(matchError({ l1: 11 }, lines, 10)).toBe("overVoucher");
    expect(matchError({ l2: 9_000_001 }, lines, 99_000_000)).toBe("overLine");
    expect(
      matchError(draftOfItems([{ lineId: "l1", amount: 5 }]), lines, 10),
    ).toBeNull();
  });

  it("đổi ngày", () => {
    expect(viDate("2027-02-10")).toBe("10/02/2027");
  });
});
