import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CareStoryProvider } from "../../../test/CareStoryProvider";
import { careFeedbackRow } from "../../../test/customerCare.fixtures";
import { CareFeedbackHandlingModal } from "./CareFeedbackHandlingModal";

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

describe("CareFeedbackHandlingModal", () => {
  beforeEach(() => vi.clearAllMocks());

  it("hiện điểm, khách và nhận xét của đánh giá", () => {
    render(
      <CareStoryProvider>
        <CareFeedbackHandlingModal
          feedback={careFeedbackRow}
          onClose={vi.fn()}
        />
      </CareStoryProvider>,
    );
    expect(screen.getByText("2★")).toBeInTheDocument();
    expect(screen.getByText(/Nguyễn Văn A · 81A-49011/)).toBeInTheDocument();
    expect(screen.getByText("“Chờ lâu hơn hẹn”")).toBeInTheDocument();
  });

  it("đánh giá mới: lưu mặc định 'Đã liên hệ' kèm ghi chú đã nhập", async () => {
    api.updateFeedbackHandling.mockResolvedValue({});
    const onClose = vi.fn();
    render(
      <CareStoryProvider>
        <CareFeedbackHandlingModal
          feedback={careFeedbackRow}
          onClose={onClose}
        />
      </CareStoryProvider>,
    );
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "  Đã gọi khách  " },
    });
    fireEvent.click(screen.getByTestId("care-feedback-save"));
    await waitFor(() =>
      expect(api.updateFeedbackHandling).toHaveBeenCalledWith("f1", {
        handlingStatus: "CONTACTED",
        handlingNote: "Đã gọi khách",
      }),
    );
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });
});
