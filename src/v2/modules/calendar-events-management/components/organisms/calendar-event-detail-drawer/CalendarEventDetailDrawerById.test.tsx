import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CalendarEventDetailDrawerById } from "./CalendarEventDetailDrawerById";

vi.mock("../../../api/calendarEventsApi", () => ({
  calendarEventsApi: {
    get: vi.fn().mockResolvedValue({
      id: "evt-1",
      title: "Họp giao ban",
      description: "Nội dung cuộc họp",
      startAt: "2026-12-02T08:00:00Z",
      endAt: "2026-12-02T09:00:00Z",
      isAllDay: false,
      colorToken: "teal",
      isCompleted: false,
      createdBy: "u1",
      createdByName: "Admin",
      attachmentCount: 0,
      createdAt: "2026-12-01T00:00:00Z",
      updatedAt: "2026-12-01T00:00:00Z",
    }),
  },
  getCalendarEventAttachmentsBasePath: (id: string) =>
    `/api/v2/calendar-events-management/${id}/attachments`,
}));

describe("CalendarEventDetailDrawerById", () => {
  it("tải và hiển thị chi tiết sự kiện lịch theo ID", async () => {
    render(
      <QueryClientProvider
        client={
          new QueryClient({ defaultOptions: { queries: { retry: false } } })
        }
      >
        <CalendarEventDetailDrawerById
          eventId="evt-1"
          open
          onClose={() => undefined}
        />
      </QueryClientProvider>,
    );
    expect((await screen.findAllByText("Họp giao ban")).length).toBeGreaterThan(
      0,
    );
  });
});
