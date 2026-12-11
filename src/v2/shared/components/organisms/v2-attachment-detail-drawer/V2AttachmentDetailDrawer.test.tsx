import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { V2AttachmentDetailDrawer } from "./V2AttachmentDetailDrawer";

describe("V2AttachmentDetailDrawer", () => {
  it("hiển thị metadata của tệp và nội dung xem trước", () => {
    render(
      <V2AttachmentDetailDrawer
        open
        onClose={vi.fn()}
        file={{
          id: "att-1",
          ownerType: "CALENDAR_EVENT",
          ownerId: "evt-1",
          category: "KHAC",
          isOriginal: false,
          fileName: "ghi-chu.txt",
          fileSize: 2048,
          mimeType: "text/plain",
          origin: "V2",
          createdBy: "u1",
          createdAt: "2026-12-02T07:00:00.000Z",
          isDeleted: false,
          deletedAt: null,
          deletedBy: null,
        }}
        previewFile={{
          name: "ghi-chu.txt",
          mimeType: "text/plain",
          text: "Nội dung ghi chú mẫu",
        }}
      />,
    );

    expect(screen.getAllByText("Chi tiết tài liệu").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Xem trước tài liệu").length).toBeGreaterThan(0);
    expect(screen.getAllByText("ghi-chu.txt").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Sự kiện lịch · evt-1/).length).toBeGreaterThan(
      0,
    );
    expect(screen.getAllByText("Nội dung ghi chú mẫu").length).toBeGreaterThan(
      0,
    );
  });
});
