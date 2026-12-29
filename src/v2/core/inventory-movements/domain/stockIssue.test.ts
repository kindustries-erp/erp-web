import { describe, expect, it } from "vitest";
import {
  canCancelStockIssue,
  canDeleteStockIssue,
  canEditStockIssue,
  canPostStockIssue,
  emptyStockIssueForm,
  toStockIssueForm,
  toStockIssuePayload,
  validateStockIssueForm,
} from "./stockIssue";
import type { StockVoucherDetail } from "./stockVoucher";

const detail = (over: Partial<StockVoucherDetail> = {}): StockVoucherDetail =>
  ({
    id: "i1",
    voucherNo: "GSI-1",
    voucherDate: "2026-12-22T00:00:00.000Z",
    status: "DRAFT",
    partnerName: "Khách A",
    branchId: null,
    totalAmount: 0,
    remarks: null,
    createdAt: "2026-12-22T00:00:00.000Z",
    lines: [
      {
        id: "l1",
        lineNo: 1,
        itemCode: "PT-1",
        itemName: "Lọc dầu",
        unit: "Cái",
        qty: 2,
        unitCost: null,
        amount: 0,
        direction: "OUT",
        notes: null,
      },
    ],
    ...over,
  }) as StockVoucherDetail;

describe("stockIssue", () => {
  it("form mới có ngày hôm nay và một dòng trống", () => {
    const form = emptyStockIssueForm("2026-12-22");
    expect(form.voucherDate).toBe("2026-12-22");
    expect(form.lines).toHaveLength(1);
    expect(validateStockIssueForm(form)).toBe("itemCode");
  });

  it("đổi chi tiết phiếu sang form rồi sang payload, không gửi đơn giá", () => {
    const form = toStockIssueForm(detail());
    expect(form).toMatchObject({
      voucherDate: "2026-12-22",
      partnerName: "Khách A",
      remarks: "",
    });
    expect(validateStockIssueForm(form)).toBeNull();
    const payload = toStockIssuePayload(form);
    expect(payload).toEqual({
      voucherDate: "2026-12-22",
      partnerName: "Khách A",
      remarks: undefined,
      warehouseId: null,
      branchId: null,
      lines: [
        {
          itemCode: "PT-1",
          itemName: "Lọc dầu",
          unit: "Cái",
          qty: 2,
          notes: undefined,
        },
      ],
    });
    expect(payload.lines[0]).not.toHaveProperty("unitCost");
  });

  it.each([
    ["voucherDate", { voucherDate: "" }],
    ["lines", { lines: [] }],
  ])("báo lỗi %s", (key, patch) => {
    const form = { ...toStockIssueForm(detail()), ...patch };
    expect(validateStockIssueForm(form)).toBe(key);
  });

  it("báo lỗi dòng thiếu tên hoặc số lượng không dương", () => {
    const form = toStockIssueForm(detail());
    expect(
      validateStockIssueForm({
        ...form,
        lines: [{ ...form.lines[0], itemName: " " }],
      }),
    ).toBe("itemName");
    expect(
      validateStockIssueForm({
        ...form,
        lines: [{ ...form.lines[0], qty: "0" }],
      }),
    ).toBe("qty");
  });

  it("phiếu nháp tạo tay: sửa, ghi sổ, xóa được; không hủy", () => {
    const issue = detail();
    expect(canEditStockIssue(issue)).toBe(true);
    expect(canPostStockIssue(issue)).toBe(true);
    expect(canDeleteStockIssue(issue)).toBe(true);
    expect(canCancelStockIssue(issue)).toBe(false);
  });

  it("phiếu sinh từ phiếu dịch vụ: không sửa, hủy hay xóa tay; vẫn ghi sổ được khi còn nháp", () => {
    const issue = detail({ sourceId: "c1", sourceCode: "GR-PDV-1" });
    expect(canEditStockIssue(issue)).toBe(false);
    expect(canPostStockIssue(issue)).toBe(true);
    expect(canDeleteStockIssue(issue)).toBe(false);
    expect(canCancelStockIssue({ ...issue, status: "POSTED" })).toBe(false);
  });

  it("ngày phiếu lấy theo giờ máy, không cắt chuỗi UTC", () => {
    const iso = "2026-12-21T17:30:00.000Z";
    expect(toStockIssueForm(detail({ voucherDate: iso })).voucherDate).toBe(
      new Date(iso).toLocaleDateString("sv-SE"),
    );
    expect(
      toStockIssueForm(detail({ voucherDate: "2026-12-22" })).voucherDate,
    ).toBe("2026-12-22");
  });

  it("phiếu đã ghi sổ: chỉ hủy được", () => {
    const issue = detail({ status: "POSTED" });
    expect(canEditStockIssue(issue)).toBe(false);
    expect(canPostStockIssue(issue)).toBe(false);
    expect(canDeleteStockIssue(issue)).toBe(false);
    expect(canCancelStockIssue(issue)).toBe(true);
  });

  it("bỏ kho đã chọn thì gửi chi nhánh trống để phiếu về chi nhánh mặc định", () => {
    const form = {
      ...toStockIssueForm(detail()),
      warehouseId: "",
      branchId: "",
    };
    expect(toStockIssuePayload(form)).toMatchObject({
      warehouseId: null,
      branchId: null,
    });
  });

  it("chọn kho thì gửi kho kèm chi nhánh của kho", () => {
    const form = {
      ...toStockIssueForm(detail()),
      warehouseId: "w1",
      branchId: "b1",
    };
    expect(toStockIssuePayload(form)).toMatchObject({
      warehouseId: "w1",
      branchId: "b1",
    });
  });
});
