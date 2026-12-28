import { describe, expect, it } from "vitest";
import { V2SectionStatus } from "@/v2/shared/components/molecules/v2-section-nav";
import { emptyCashflowManualForm } from "../cashflow-manual-drawer/CashflowManualDrawer.helper";
import { toCashflowLabelDraft } from "../cashflow-management-drawer/CashflowManagementDrawer.form.hook";
import { cashflowDetailFixture as record } from "../cashflow-management-drawer/cashflowManagementDrawer.fixtures";
import { buildCashflowFormNav } from "./CashflowVoucherForm.nav";
import {
  cashflowLabelPatchOf,
  cashflowRecordFormValues,
} from "./cashflowVoucherFormValues.rule";

describe("giá trị form của dòng đã lưu", () => {
  it("lấy dữ liệu gốc từ dòng, nhãn từ bản nháp; giờ theo VN", () => {
    const draft = { ...toCashflowLabelDraft(record), note: "mới" };
    expect(cashflowRecordFormValues(record, draft)).toMatchObject({
      accountId: "a1",
      transactedAt: "2026-11-30T10:00",
      direction: "OUT",
      amount: 250000,
      referenceNumber: "FT123",
      correspondentBank: "VCB",
      note: "mới",
      partner: "master:p1",
    });
  });

  it("chỉ nhận phần nhãn, giữ null là giá trị xóa", () => {
    expect(
      cashflowLabelPatchOf({ amount: 1, description: "x", purpose: null }),
    ).toEqual({ purpose: null });
  });
});

describe("buildCashflowFormNav", () => {
  const status = (
    patch = {},
    errorField: "amount" | "correspondentAccount" | null = null,
  ) =>
    Object.fromEntries(
      buildCashflowFormNav({
        t: (key) => key,
        form: {
          ...emptyCashflowManualForm("2026-12-10T10:30", "a1"),
          ...patch,
        },
        errorField,
        attachmentCount: 0,
      }).map((item) => [item.key, item.status]),
    );

  it("nhóm thông tin đủ khi có số tiền, ngày, tài khoản", () => {
    expect(status().info).toBe(V2SectionStatus.PARTIAL);
    expect(status({ amount: 1 }).info).toBe(V2SectionStatus.COMPLETE);
    expect(status({ branchIds: ["b"] }).partner).toBe(V2SectionStatus.COMPLETE);
  });

  it("lỗi số tài khoản nhận nằm ở nhóm Đối tượng", () => {
    expect(status({}, "amount").info).toBe(V2SectionStatus.ERROR);
    expect(status({}, "correspondentAccount").transfer).toBe(
      V2SectionStatus.ERROR,
    );
  });
});
