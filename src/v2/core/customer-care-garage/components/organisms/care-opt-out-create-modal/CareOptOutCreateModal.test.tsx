import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CareStoryProvider } from "../../../test/CareStoryProvider";
import { CareOptOutCreateModal } from "./CareOptOutCreateModal";

const api = vi.hoisted(() => ({
  sendNow: vi.fn(),
  updateFeedbackHandling: vi.fn(),
  createOptOut: vi.fn(),
  revokeOptOut: vi.fn(),
}));

vi.mock("@/v2/core/customer-care-garage/api/customerCareApi", async (orig) => ({
  ...(await orig<object>()),
  customerCareApi: api,
}));

const renderModal = (onClose = vi.fn()) =>
  render(
    <CareStoryProvider>
      <CareOptOutCreateModal open onClose={onClose} />
    </CareStoryProvider>,
  );

describe("CareOptOutCreateModal", () => {
  beforeEach(() => vi.clearAllMocks());

  it("chưa đủ 9 số thì không cho thêm", () => {
    renderModal();
    fireEvent.change(screen.getAllByRole("textbox")[0], {
      target: { value: "9123" },
    });
    expect(screen.getByTestId("care-opt-out-create-submit")).toBeDisabled();
  });

  it("đủ số thì gửi SĐT và lý do rồi đóng", async () => {
    api.createOptOut.mockResolvedValue({});
    const onClose = vi.fn();
    renderModal(onClose);
    const [phone, reason] = screen.getAllByRole("textbox");
    fireEvent.change(phone, { target: { value: "0912345678" } });
    fireEvent.change(reason, { target: { value: "Khách gọi yêu cầu" } });
    fireEvent.click(screen.getByTestId("care-opt-out-create-submit"));
    await waitFor(() =>
      expect(api.createOptOut).toHaveBeenCalledWith(
        { phoneLocal: "912345678", reason: "Khách gọi yêu cầu" },
        expect.anything(),
      ),
    );
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });
});
