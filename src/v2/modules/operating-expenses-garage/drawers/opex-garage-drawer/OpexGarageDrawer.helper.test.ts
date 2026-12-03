import { describe, expect, it } from "vitest";
import { OpexRecurrenceType } from "@/v2/core/operating-expenses";
import { opexRow } from "../../test/opexGarage.fixtures";
import {
  emptyOpexForm,
  isOpexFormValid,
  needsRecurringScope,
  toOpexForm,
} from "./OpexGarageDrawer.helper";
import { OpexDrawerMode } from "./OpexGarageDrawer.type";

describe("OpexGarageDrawer.helper", () => {
  it("bản ghi → form, tiền bỏ phần .00", () => {
    const f = toOpexForm(
      opexRow({ ojAmount: "500000.00" }),
      OpexDrawerMode.EDIT,
    );
    expect(f.amount).toBe("15000000");
    expect(f.ojAmount).toBe("500000");
    expect(f.branchIds).toEqual(["b-pq"]);
  });

  it("nhân đôi bỏ lặp và bỏ loại hoa hồng tự tính", () => {
    const row = opexRow({
      categoryKey: "HOA_HONG_SALE",
      recurrenceType: OpexRecurrenceType.MONTHLY,
      recurrenceUntilYear: 2027,
      recurrenceUntilMonth: 2,
    });
    const f = toOpexForm(row, OpexDrawerMode.DUPLICATE);
    expect(f.categoryKey).toBe("");
    expect(f.recurring).toBe(false);
    expect(f.recurrenceUntilYear).toBeNull();
  });

  it("kiểm tra bắt buộc, số tiền và chặn hoa hồng tự tính", () => {
    expect(isOpexFormValid(emptyOpexForm())).toBe(false);
    const ok = toOpexForm(opexRow(), OpexDrawerMode.EDIT);
    expect(isOpexFormValid(ok)).toBe(true);
    expect(isOpexFormValid({ ...ok, ojAmount: "99999999" })).toBe(false);
    expect(isOpexFormValid({ ...ok, categoryKey: "HOA_HONG_DV" })).toBe(false);
  });

  it("hỏi phạm vi khi sửa dòng lặp mà không đổi kỳ", () => {
    const row = opexRow({ recurrenceType: OpexRecurrenceType.MONTHLY });
    const f = toOpexForm(row, OpexDrawerMode.EDIT);
    expect(needsRecurringScope(row, f)).toBe(true);
    expect(needsRecurringScope(row, { ...f, periodMonth: 12 })).toBe(false);
    expect(
      needsRecurringScope(
        opexRow(),
        toOpexForm(opexRow(), OpexDrawerMode.EDIT),
      ),
    ).toBe(false);
    expect(needsRecurringScope(undefined, f)).toBe(false);
  });
});
