import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  PERIOD,
  renderWithQuery,
  samplePayments,
} from "../../../test/payroll.fixtures";

const http = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  delete: vi.fn(),
}));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: http,
  V2_API_BASE_URL: "",
}));
import { PaymentPanel } from "./PaymentPanel";

const BASE = "/api/v2/payroll-finance/payments";
const show = (canUpdate = true) =>
  renderWithQuery(
    <PaymentPanel period={PERIOD} branchId="dt" canUpdate={canUpdate} />,
  );

describe("PaymentPanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    http.get.mockResolvedValue({ data: samplePayments() });
    http.post.mockResolvedValue({ data: {} });
    http.delete.mockResolvedValue({ data: {} });
  });

  it("gợi ý được tích sẵn, sửa vượt thì chặn, bấm khớp mới lưu", async () => {
    show();
    fireEvent.click(
      (await screen.findAllByRole("button", { name: "Khớp" }))[0],
    );
    const submit = await screen.findByRole("button", { name: "Khớp 2 người" });
    expect(http.post).not.toHaveBeenCalled();
    const amount = screen.getByLabelText("Số tiền của Trần Thị Bình");
    fireEvent.change(amount, { target: { value: "9500000" } });
    expect(await screen.findByText(/vượt số tiền chưa khớp/)).toBeVisible();
    expect(submit).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox", { name: "Trần Thị Bình" }));
    fireEvent.click(screen.getByRole("button", { name: "Khớp 1 người" }));
    await waitFor(() =>
      expect(http.post).toHaveBeenCalledWith(BASE, {
        period: PERIOD,
        branchId: "dt",
        voucherId: "v1",
        items: [{ lineId: "l1", amount: 15_260_241 }],
      }),
    );
  });

  it("bỏ khớp phải xác nhận", async () => {
    show();
    fireEvent.click((await screen.findAllByText(/Trần Thị Bình/))[0]);
    fireEvent.click(
      await screen.findByRole("button", { name: "Bỏ khớp PC-TM-001" }),
    );
    expect(http.delete).not.toHaveBeenCalled();
    const text = await screen.findByText(/không còn tính là đã trả/);
    const modal = text.closest<HTMLElement>(
      '[role="dialog"],[role="alertdialog"]',
    );
    fireEvent.click(within(modal!).getByRole("button", { name: "Bỏ khớp" }));
    await waitFor(() => expect(http.delete).toHaveBeenCalledWith(`${BASE}/m1`));
  });

  it("chưa chốt lương thì chỉ báo phải chốt; chỉ xem thì không có nút khớp", async () => {
    http.get.mockResolvedValue({
      data: samplePayments({ locked: false, lines: [], vouchers: [] }),
    });
    const { unmount } = show();
    expect(await screen.findByText("Chưa chốt lương tháng này")).toBeVisible();
    unmount();
    http.get.mockResolvedValue({ data: samplePayments() });
    show(false);
    await screen.findAllByText("PC-NH-010");
    expect(screen.queryByRole("button", { name: "Khớp" })).toBeNull();
  });
});
