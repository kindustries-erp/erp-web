import { describe, expect, it } from "vitest";
import { sampleProfiles } from "../test/payroll.data";
import {
  bracketsOk,
  profileErrors,
  sumRates,
  toProfileForm,
} from "./payroll.rules";

const [saved, apprentice] = sampleProfiles();
const form = (over = {}) => ({
  ...toProfileForm(saved, "dt", "2027-02"),
  ...over,
});

describe("quy tắc hồ sơ lương", () => {
  it("mở hồ sơ: áp từ tháng đang xem, người học việc không đóng bảo hiểm", () => {
    expect(form()).toMatchObject({
      effectiveFrom: "2027-02",
      baseSalary: 15_000_000,
    });
    expect(form()).not.toHaveProperty("id");
    expect(toProfileForm(apprentice, "dt", "2027-02")).toMatchObject({
      insured: false,
      taxMethod: "FLAT",
      branchId: "dt",
    });
  });

  it("bắt lỗi lương, mức đóng, phụ cấp trùng tên và tỷ lệ chưa đủ 100%", () => {
    expect(profileErrors(form())).toEqual([]);
    const meal = { name: "Ăn", amount: 1, taxable: true, byWorkDays: false };
    expect(
      profileErrors(
        form({
          baseSalary: 0,
          insuranceSalary: 0,
          allowances: [meal, { ...meal, name: " ăn" }],
          costSplits: [{ branchId: "dt", percent: 60 }],
        }),
      ),
    ).toEqual(["baseSalary", "insuranceSalary", "allowances", "costSplits"]);
    const thirds = ["a", "b", "c"].map((branchId, i) => ({
      branchId,
      percent: i ? 33.333 : 33.334,
    }));
    expect(profileErrors(form({ costSplits: thirds }))).toEqual([]);
  });

  it("biểu thuế tăng dần, chỉ bậc cuối để trống; cộng tỷ lệ không lệch số lẻ", () => {
    expect(
      bracketsOk([
        { upTo: 10, rate: 5 },
        { upTo: null, rate: 10 },
      ]),
    ).toBe(true);
    expect(
      bracketsOk([
        { upTo: null, rate: 5 },
        { upTo: null, rate: 10 },
      ]),
    ).toBe(false);
    expect(bracketsOk([{ upTo: 10, rate: 5 }])).toBe(false);
    expect(sumRates({ a: 8, b: 1.5, c: 1 })).toBe(10.5);
  });
});
