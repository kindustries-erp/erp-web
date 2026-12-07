import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CareStoryProvider } from "../../../test/CareStoryProvider";
import { careOptOutRow } from "../../../test/customerCare.fixtures";
import { CareOptOutRevokeModal } from "./CareOptOutRevokeModal";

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

const renderModal = (source: "STAFF" | "ZALO_WITHDRAW") =>
  render(
    <CareStoryProvider>
      <CareOptOutRevokeModal target={careOptOutRow(source)} onClose={vi.fn()} />
    </CareStoryProvider>,
  );

describe("CareOptOutRevokeModal", () => {
  beforeEach(() => vi.clearAllMocks());

  it("cờ do khách rút đồng ý trên Zalo: phải nhập lý do mới gỡ được", async () => {
    api.revokeOptOut.mockResolvedValue({});
    renderModal("ZALO_WITHDRAW");
    const confirm = screen.getByRole("button", { name: "Gỡ cờ" });
    expect(confirm).toBeDisabled();
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "Khách đồng ý lại qua điện thoại" },
    });
    expect(confirm).toBeEnabled();
    fireEvent.click(confirm);
    await waitFor(() =>
      expect(api.revokeOptOut).toHaveBeenCalledWith(
        "o-ZALO_WITHDRAW",
        "Khách đồng ý lại qua điện thoại",
      ),
    );
  });

  it("cờ do nhân viên thêm: gỡ được khi bỏ trống lý do", () => {
    renderModal("STAFF");
    expect(screen.getByRole("button", { name: "Gỡ cờ" })).toBeEnabled();
  });
});
