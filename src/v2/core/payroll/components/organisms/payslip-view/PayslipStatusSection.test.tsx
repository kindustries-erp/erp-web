import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  PERIOD,
  renderWithQuery,
  sampleSlip,
} from "../../../test/payroll.fixtures";
import type { PayrollSlip } from "../../../domain/settlement.types";

const http = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: http,
  V2_API_BASE_URL: "",
}));
import { PayslipStatusSection } from "./PayslipStatusSection";

const key = { period: PERIOD, branchId: "dt" };
const show = (slip: PayrollSlip | null, canUpdate = true) =>
  renderWithQuery(
    <PayslipStatusSection
      {...key}
      employeeId="nv1"
      slip={slip}
      canUpdate={canUpdate}
    />,
  );

describe("PayslipStatusSection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    http.post.mockResolvedValue({ data: {} });
  });

  it("khiếu nại: thấy lý do, gửi lại kèm giải thích", async () => {
    show(sampleSlip({ status: "DISPUTED", reason: "Thiếu công" }));
    expect(screen.getByText("Nhân viên báo: Thiếu công")).toBeVisible();
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: " Đã cộng " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Gửi lại" }));
    await waitFor(() =>
      expect(http.post).toHaveBeenCalledWith(
        "/api/v2/payroll-finance/slips/send",
        { ...key, employeeIds: ["nv1"], reply: "Đã cộng" },
      ),
    );
  });

  it("chờ xác nhận thì ghi nhận được ký giấy; số đã đổi thì phải gửi lại trước", async () => {
    const { unmount } = show(sampleSlip());
    fireEvent.click(
      screen.getByRole("button", { name: "Ghi nhận đã ký giấy" }),
    );
    await waitFor(() =>
      expect(http.post).toHaveBeenCalledWith(
        "/api/v2/payroll-finance/slips/paper",
        { ...key, employeeId: "nv1" },
      ),
    );
    unmount();
    show(sampleSlip({ stale: true }));
    expect(screen.queryByRole("button", { name: /ký giấy/ })).toBeNull();
    expect(screen.getByRole("button", { name: "Gửi lại" })).toBeVisible();
  });

  it("chỉ xem thì không có nút, không có ô nhập", () => {
    show(sampleSlip({ status: "DISPUTED", reason: "x" }), false);
    expect(screen.queryByRole("button", { name: /Gửi|ký/ })).toBeNull();
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});
