import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { debtOf, flowOf, nettingIssue } from "../../test/flowOf";
import { GarageVoucherImpact, isImpactBlocking, voucherSavedToast } from ".";

const RELEASED = nettingIssue("Gỡ phần cấn sao kê A với hóa đơn B: 40 đ");
const SKIPPED = nettingIssue("Bạn chưa có quyền", "NETTING_SKIPPED");
const ERROR = {
  ...nettingIssue("Kỳ đã khóa", "X"),
  severity: "error" as const,
};
const state = (patch: Partial<ReturnType<typeof flowOf>> = {}) => ({
  data: { ...flowOf(null), ...patch },
  isFetching: false,
  error: null,
});
const show = (impact: Parameters<typeof isImpactBlocking>[0]) =>
  render(<GarageVoucherImpact message="Câu hỏi" impact={impact} />);

describe("GarageVoucherImpact", () => {
  it("liệt kê nợ tăng lại (cộng các khoản) và phần cấn bị gỡ", () => {
    const impact = state({
      balances: [debtOf("1", -40), debtOf("2", -60)],
      issues: [RELEASED],
    });
    show(impact);
    const items = screen.getAllByRole("listitem").map((li) => li.textContent);
    expect(items[0]).toMatch(/^Nợ tăng lại 100/);
    expect(items[1]).toBe(RELEASED.message);
    expect(isImpactBlocking(impact)).toBe(false);
  });

  it("số dư của dòng sao kê không phải công nợ nên không báo nợ tăng", () => {
    const debt = debtOf("1", -40);
    const line = { ...debt, ref: { ...debt.ref, type: "CASHFLOW_VOUCHER" } };
    show(state({ balances: [line], issues: [RELEASED] }));
    expect(screen.getByText(RELEASED.message)).toBeInTheDocument();
    expect(screen.queryByText(/Nợ tăng lại/)).toBeNull();
  });

  it("không có gì đi theo thì chỉ có câu hỏi", () => {
    show(state());
    expect(screen.getByText("Câu hỏi")).toBeInTheDocument();
    expect(screen.queryByText("Khi xác nhận")).toBeNull();
  });

  it("đang tính và API báo lỗi thì khóa nút; mất mạng thì vẫn cho bấm", () => {
    const loading = { isFetching: true, error: null };
    expect(isImpactBlocking(loading)).toBe(true);
    const { unmount } = show(loading);
    expect(screen.getByRole("status")).toHaveTextContent("Đang tính");
    unmount();

    const denied = state({ issues: [ERROR], balances: [debtOf("1", -40)] });
    expect(isImpactBlocking(denied)).toBe(true);
    const second = show(denied);
    expect(screen.getByRole("alert")).toHaveTextContent("Kỳ đã khóa");
    expect(screen.queryByText("Khi xác nhận")).toBeNull();
    second.unmount();

    const failed = { isFetching: false, error: new Error("network") };
    expect(isImpactBlocking(failed)).toBe(false);
    show(failed);
    expect(screen.getByRole("alert")).toHaveTextContent("Chưa xem trước được");
  });
});

describe("voucherSavedToast", () => {
  it("kèm phần đã cấn; thiếu quyền thì chuyển thành cảnh báo", () => {
    expect(voucherSavedToast("Đã lưu", [])).toEqual({
      title: "Đã lưu",
      variant: "success",
    });
    expect(voucherSavedToast("Đã lưu", [RELEASED])).toMatchObject({
      description: RELEASED.message,
      variant: "success",
    });
    expect(voucherSavedToast("Đã lưu", [SKIPPED]).variant).toBe("warning");
    expect(
      voucherSavedToast("Đã lưu", [nettingIssue("Khác", "OTHER")]),
    ).not.toHaveProperty("description");
  });
});
