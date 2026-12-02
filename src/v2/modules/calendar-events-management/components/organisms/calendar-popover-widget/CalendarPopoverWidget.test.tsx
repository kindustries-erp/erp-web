import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CalendarEventColorToken } from "../../../types/calendarEvent.type";
import { CalendarPopoverWidget } from "./CalendarPopoverWidget";

const apiMock = vi.hoisted(() => ({
  list: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));

const ownerFilesMock = vi.hoisted(() => ({
  basePath: "/api/v2/calendar-events-management/evt-new/attachments",
  list: vi.fn().mockResolvedValue({ items: [], policy: null, categories: [] }),
  upload: vi.fn().mockResolvedValue([]),
  remove: vi.fn().mockResolvedValue(undefined),
  downloadUrl: vi
    .fn()
    .mockResolvedValue({ url: "https://example.com/file.pdf" }),
}));

vi.mock("../../../api/calendarEventsApi", () => ({
  calendarEventsApi: apiMock,
  getCalendarEventAttachmentsBasePath: (id: string) =>
    `/api/v2/calendar-events-management/${id}/attachments`,
}));

vi.mock("@/v2/shared/files", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/v2/shared/files")>();
  return {
    ...actual,
    createV2OwnerFilesApi: () => ownerFilesMock,
  };
});

vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));

const renderWidget = () => {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={client}>
      <CalendarPopoverWidget
        trigger={<button data-testid="footer-clock-trigger">02/12/2026</button>}
      />
    </QueryClientProvider>,
  );
};

describe("CalendarPopoverWidget", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const todayIso = new Date().toISOString();
    apiMock.list.mockResolvedValue([
      {
        id: "evt-1",
        createdBy: "u1",
        createdByName: "Admin",
        title: "Họp toàn công ty",
        description: "Nội dung họp",
        startAt: todayIso,
        endAt: null,
        isAllDay: true,
        colorToken: CalendarEventColorToken.TEAL,
        isCompleted: false,
        attachmentCount: 2,
        createdAt: todayIso,
        updatedAt: todayIso,
      },
    ]);
    apiMock.create.mockResolvedValue({
      id: "evt-new",
      createdBy: "u1",
      createdByName: "Admin",
      title: "Sự kiện mới",
      description: null,
      startAt: todayIso,
      endAt: null,
      isAllDay: false,
      colorToken: CalendarEventColorToken.TEAL,
      isCompleted: false,
      attachmentCount: 0,
      createdAt: todayIso,
      updatedAt: todayIso,
    });
  });

  it("mở popover lịch khi click vào ngày tháng năm và hiển thị danh sách sự kiện", async () => {
    renderWidget();
    fireEvent.click(screen.getByTestId("footer-clock-trigger"));

    expect(
      await screen.findByTestId("calendar-popover-widget"),
    ).toBeInTheDocument();
    expect(await screen.findByText("Họp toàn công ty")).toBeInTheDocument();
    expect(
      within(screen.getByTestId("calendar-event-item-evt-1")).getByText("2"),
    ).toBeInTheDocument();
  });

  it("mở form tạo sự kiện và lưu thành công", async () => {
    renderWidget();
    fireEvent.click(screen.getByTestId("footer-clock-trigger"));

    const createBtn = await screen.findByTestId("calendar-create-event-btn");
    fireEvent.click(createBtn);

    const input = await screen.findByTestId("calendar-event-title-input");
    fireEvent.change(input, { target: { value: "Sự kiện mới" } });
    fireEvent.click(screen.getByTestId("calendar-event-submit-btn"));

    await waitFor(() => expect(apiMock.create).toHaveBeenCalledTimes(1));
    expect(apiMock.create.mock.calls[0][0]).toMatchObject({
      title: "Sự kiện mới",
    });
  });

  it("chuyển sang chi tiết sự kiện có V2AttachmentsPanel khi click vào sự kiện", async () => {
    renderWidget();
    fireEvent.click(screen.getByTestId("footer-clock-trigger"));

    const titleEl = await screen.findByText("Họp toàn công ty");
    fireEvent.click(titleEl);

    expect(
      await screen.findByTestId("calendar-event-detail"),
    ).toBeInTheDocument();
  });
});
