import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  renderWithQuery,
  sampleMyPayslip,
} from "../../../test/payroll.fixtures";

const http = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: http,
  V2_API_BASE_URL: "",
}));
import { MyPayslipsPanel } from "./MyPayslipsPanel";

const answerUrl = "/api/v2/my-payslips/s1/answer";
const { sentAt } = sampleMyPayslip();
const serve = (slips: object[], linked = true) =>
  http.get.mockResolvedValue({ data: { linked, slips } });

describe("MyPayslipsPanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    serve([sampleMyPayslip()]);
    http.post.mockResolvedValue({ data: {} });
  });

  it("xác nhận đúng; không thấy phần công ty chi trả", async () => {
    renderWithQuery(<MyPayslipsPanel />);
    expect((await screen.findAllByText(/15\.260\.241/))[0]).toBeVisible();
    expect(screen.queryByText("Công ty chi trả")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận đúng" }));
    await waitFor(() =>
      expect(http.post).toHaveBeenCalledWith(answerUrl, {
        agree: true,
        reason: undefined,
        sentAt,
      }),
    );
  });

  it("báo sai sót phải ghi lý do", async () => {
    renderWithQuery(<MyPayslipsPanel />);
    fireEvent.click(await screen.findByRole("button", { name: "Có sai sót" }));
    fireEvent.click(await screen.findByRole("button", { name: "Xác nhận" }));
    expect(http.post).not.toHaveBeenCalled();
    fireEvent.change(screen.getByPlaceholderText("Nhập lý do"), {
      target: { value: "Thiếu 2 giờ tăng ca" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận" }));
    await waitFor(() =>
      expect(http.post).toHaveBeenCalledWith(answerUrl, {
        agree: false,
        reason: "Thiếu 2 giờ tăng ca",
        sentAt,
      }),
    );
  });

  it("đã trả lời thì hết nút; tài khoản chưa nối nhân viên thì nói rõ", async () => {
    serve([sampleMyPayslip({ status: "DISPUTED", reason: "Thiếu công" })]);
    const { unmount } = renderWithQuery(<MyPayslipsPanel />);
    expect(await screen.findByText("Bạn đã báo: Thiếu công")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Xác nhận đúng" })).toBeNull();
    unmount();
    serve([], false);
    renderWithQuery(<MyPayslipsPanel />);
    expect(await screen.findByText(/chưa nối với hồ sơ/)).toBeVisible();
  });
});
