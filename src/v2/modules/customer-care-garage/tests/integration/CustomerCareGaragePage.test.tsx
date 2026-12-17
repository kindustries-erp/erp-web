import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CustomerCareGaragePage } from "../../pages/CustomerCareGaragePage";

const api = vi.hoisted(() => ({
  listSettings: vi.fn(),
  updateSetting: vi.fn(),
  testSend: vi.fn(),
  connection: vi.fn(),
  notifyRecipients: vi.fn(),
  listMessages: vi.fn(),
  listFeedbacks: vi.fn(),
  updateFeedbackHandling: vi.fn(),
  listOptOuts: vi.fn(),
  createOptOut: vi.fn(),
  revokeOptOut: vi.fn(),
  monthlyReport: vi.fn(),
  sendNow: vi.fn(),
}));

vi.mock("@/v2/core/customer-care-garage/api/customerCareApi", async (orig) => ({
  ...(await orig<object>()),
  customerCareApi: api,
}));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));

const setting = {
  id: "s1",
  key: "THANKS_AFTER_SERVICE",
  enabled: true,
  delayDays: 3,
  daysBefore: null,
  sendHourFrom: 8,
  sendHourTo: 21,
  skipSunday: true,
  templateId: "678505",
  templateParamMap: { customer_name: "customerName" },
  activeFrom: null,
  dedupeDays: 7,
  maxPerPhone30d: 2,
  lowRatingThreshold: 3,
  lowRatingNotifyUserIds: [],
  updatedAt: "2026-12-05T00:00:00Z",
};

const renderPage = (url = "/garage-customer-care") => {
  window.history.pushState({}, "", url);
  return render(
    <QueryClientProvider
      client={
        new QueryClient({
          defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
          },
        })
      }
    >
      <div className="h-[800px]">
        <CustomerCareGaragePage />
      </div>
    </QueryClientProvider>,
  );
};

describe("CustomerCareGaragePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.listSettings.mockResolvedValue([
      setting,
      { ...setting, id: "s2", key: "BIRTHDAY", enabled: false },
    ]);
    api.connection.mockResolvedValue({
      status: "OK",
      sendMode: "development",
      expiresAt: null,
      lastRefreshAt: null,
      lastError: null,
      invalidSince: null,
    });
    api.notifyRecipients.mockResolvedValue([]);
    api.updateSetting.mockResolvedValue({ ...setting, enabled: false });
    api.listFeedbacks.mockResolvedValue({
      items: [
        {
          id: "fb-1",
          messageId: "m1",
          rating: 2,
          comment: "Chờ lâu",
          receivedAt: "2026-12-05T01:00:00Z",
          handlingStatus: "NEW",
          handledAt: null,
          handlingNote: null,
          phone: "84912345678",
          caseId: "c1",
          caseCode: "RO-1",
          licensePlate: "51A-12345",
          customerName: "Anh An",
          overdue: false,
        },
      ],
      total: 1,
    });
  });

  it("tắt chiến dịch phải qua modal xác nhận rồi mới gọi API", async () => {
    renderPage();
    const toggle = await screen.findByRole("switch", {
      name: /Bật chiến dịch/,
    });
    fireEvent.click(toggle);
    fireEvent.click(screen.getByTestId("care-settings-save"));

    expect(await screen.findByText("Tắt chiến dịch?")).toBeInTheDocument();
    expect(api.updateSetting).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Tắt chiến dịch" }));
    await waitFor(() =>
      expect(api.updateSetting).toHaveBeenCalledWith(
        "THANKS_AFTER_SERVICE",
        expect.objectContaining({ enabled: false }),
      ),
    );
  });

  it("mở từ thông báo: tab Đánh giá và modal xử lý của đúng đánh giá", async () => {
    renderPage("/garage-customer-care?tab=feedbacks&open=fb-1");
    await waitFor(() => expect(api.listFeedbacks).toHaveBeenCalled());
    expect(await screen.findByText("Xử lý đánh giá")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("care-feedback-save"));
    await waitFor(() =>
      expect(api.updateFeedbackHandling).toHaveBeenCalledWith("fb-1", {
        handlingStatus: "CONTACTED",
        handlingNote: undefined,
      }),
    );
  });

  it('Nhật ký tin: chỉ tin PENDING có "Gửi ngay", xác nhận rồi mới gọi API', async () => {
    const row = (id: string, status: string, phone: string) => ({
      id,
      campaign: "RECEPTION_RECEIVED",
      status,
      skipReason: null,
      phone,
      caseId: null,
      caseCode: null,
      receptionId: "r1",
      receptionNo: "TN-1",
      licensePlate: "51A-12345",
      customerId: "gc1",
      customerName: "Anh An",
      anchorAt: null,
      scheduledAt: "2026-12-07T04:15:00Z",
      sentAt: null,
      deliveredAt: null,
      attempts: 0,
      errorCode: null,
      errorMessage: null,
      createdAt: "2026-12-07T04:15:00Z",
    });
    api.listMessages.mockResolvedValue({
      items: [
        row("m-pending", "PENDING", "84911111111"),
        row("m-sent", "SENT", "84922222222"),
      ],
      total: 2,
    });
    api.sendNow.mockResolvedValue({
      id: "m-pending",
      status: "FAILED",
      errorCode: -131,
      errorMessage: "Template not approved",
      skipReason: null,
    });
    renderPage("/garage-customer-care?tab=messages");

    const sentRow = (await screen.findByText("+84 922 222 222")).closest("tr");
    fireEvent.contextMenu(sentRow as HTMLElement);
    expect(screen.queryByRole("menuitem", { name: "Gửi ngay" })).toBeNull();
    fireEvent.keyDown(document.body, { key: "Escape" });

    const pendingRow = screen.getByText("+84 911 111 111").closest("tr");
    fireEvent.contextMenu(pendingRow as HTMLElement);
    fireEvent.click(await screen.findByRole("menuitem", { name: "Gửi ngay" }));
    expect(await screen.findByText("Gửi tin ngay?")).toBeInTheDocument();
    expect(api.sendNow).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Gửi ngay" }));
    await waitFor(() => expect(api.sendNow).toHaveBeenCalledWith("m-pending"));
  });
});
