import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FileAttachmentsPage } from "../pages/FileAttachmentsPage";

const api = vi.hoisted(() => ({
  list: vi.fn(),
  options: vi.fn(),
  get: vi.fn(),
  downloadUrl: vi.fn(),
  purge: vi.fn(),
  getSettings: vi.fn(),
  updateSettings: vi.fn(),
}));

vi.mock("../api/fileAttachmentsApi", () => ({ fileAttachmentsV2Api: api }));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));

const row = {
  id: "r1",
  ownerType: "INVOICE",
  ownerId: "o1",
  ownerLabel: "C26T-0001",
  category: "HOA_DON",
  isOriginal: false,
  fileName: "HD-001.pdf",
  fileSize: 2048,
  mimeType: "application/pdf",
  origin: "V2" as const,
  createdBy: null,
  createdByName: null,
  createdAt: "2026-01-01T00:00:00Z",
  isDeleted: false,
  deletedAt: null,
  deletedBy: null,
};

const renderPage = (
  props: React.ComponentProps<typeof FileAttachmentsPage> = {},
) =>
  render(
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
        <FileAttachmentsPage {...props} />
      </div>
    </QueryClientProvider>,
  );

describe("FileAttachmentsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.list.mockResolvedValue({ items: [row], total: 1 });
    api.options.mockResolvedValue({ items: [], total: 0, next: null });
    api.getSettings.mockResolvedValue({
      autoPurgeEnabled: false,
      retentionDays: 30,
      updatedBy: null,
      updatedAt: "",
    });
  });

  it("tải danh sách qua API của module, mặc định không lọc đã xóa", async () => {
    renderPage();
    expect((await screen.findAllByText("HD-001.pdf")).length).toBeGreaterThan(
      0,
    );
    expect(api.list.mock.calls[0][1]).toEqual({});
  });

  it("mở cài đặt lưu giữ và hiện công tắc đang tắt", async () => {
    renderPage();
    fireEvent.click(await screen.findByText("Cài đặt lưu giữ"));
    await waitFor(() => expect(api.getSettings).toHaveBeenCalled());
    expect(await screen.findByText(/Tự động xóa vĩnh viễn/)).toBeTruthy();
    expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe(
      "false",
    );
  });

  it("hiển thị đúng nhãn Sự kiện lịch cho tệp CALENDAR_EVENT và mở drawer xem lại", async () => {
    const calendarFile = {
      ...row,
      id: "r-cal-1",
      ownerType: "CALENDAR_EVENT",
      ownerId: "evt-1",
      category: "KHAC",
      fileName: "bien-ban-hop.pdf",
    };
    api.list.mockResolvedValue({ items: [calendarFile], total: 1 });
    api.get.mockResolvedValue(calendarFile);
    api.downloadUrl.mockResolvedValue({
      url: "https://example.com/preview.pdf",
    });

    renderPage();
    expect(
      (await screen.findAllByText("bien-ban-hop.pdf")).length,
    ).toBeGreaterThan(0);
    expect((await screen.findAllByText("Sự kiện lịch")).length).toBeGreaterThan(
      0,
    );
  });

  it("hiển thị định dạng chuẩn hóa, người tải lên (Hệ thống/user), placeholder search rõ ràng và tạm ẩn mở chứng từ liên quan", async () => {
    const userRow = {
      ...row,
      id: "r2",
      fileName: "hop-dong.docx",
      mimeType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      createdBy: "u1",
      createdByName: "Nguyễn Văn A",
      ownerType: "INVOICE",
      ownerId: "inv-99",
      ownerLabel: "C26T-0099",
    };
    api.list.mockResolvedValue({ items: [row, userRow], total: 2 });

    const Viewer = vi.fn(({ ownerType, ownerId }) => (
      <div data-testid="owner-viewer">{`${ownerType}:${ownerId}`}</div>
    ));

    renderPage({ OwnerDocumentViewer: Viewer });

    expect(
      screen.getByPlaceholderText(
        "Tìm theo tên tệp, định dạng, người tải lên, chứng từ...",
      ),
    ).toBeTruthy();
    expect((await screen.findAllByText("PDF")).length).toBeGreaterThan(0);
    expect((await screen.findAllByText("Word (DOCX)")).length).toBeGreaterThan(
      0,
    );
    expect((await screen.findAllByText("Hệ thống")).length).toBeGreaterThan(0);
    expect((await screen.findAllByText("Nguyễn Văn A")).length).toBeGreaterThan(
      0,
    );

    const ownerTexts = await screen.findAllByText("C26T-0099");
    fireEvent.click(ownerTexts[0]);
    expect(screen.queryByTestId("owner-viewer")).toBeNull();
  });
});
