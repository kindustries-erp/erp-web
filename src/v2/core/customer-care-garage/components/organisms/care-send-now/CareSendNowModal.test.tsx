import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CareStoryProvider } from "../../../test/CareStoryProvider";
import { careMessageRow } from "../../../test/customerCare.fixtures";
import { CareSendNowModal } from "./CareSendNowModal";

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

describe("CareSendNowModal", () => {
  beforeEach(() => vi.clearAllMocks());

  it("không có tin đích thì không mở", () => {
    render(
      <CareStoryProvider>
        <CareSendNowModal target={null} onClose={vi.fn()} />
      </CareStoryProvider>,
    );
    expect(screen.queryByText("Gửi tin ngay?")).not.toBeInTheDocument();
  });

  it("bấm Gửi ngay thì gọi API theo id tin rồi đóng", async () => {
    api.sendNow.mockResolvedValue({
      id: careMessageRow.id,
      status: "SENT",
      errorCode: null,
      errorMessage: null,
      skipReason: null,
    });
    const onClose = vi.fn();
    render(
      <CareStoryProvider>
        <CareSendNowModal target={careMessageRow} onClose={onClose} />
      </CareStoryProvider>,
    );
    expect(screen.getByText("Gửi tin ngay?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Gửi ngay" }));
    await waitFor(() => expect(api.sendNow).toHaveBeenCalledWith("m2"));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });
});
