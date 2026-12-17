---
name: calendar-events
description: Module Web V2 Footer Calendar Popover & Event Widget (`CalendarPopoverWidget`), tích hợp Multi Attachments V2 (`V2AttachmentsPanel`, `V2FilePreviewPanel`) và đồng bộ `/file-attachments` V2.
---

# Calendar Events (Web V2)

- **Vị trí**: `src/v2/modules/calendar-events/`
- **Trigger**: Ghép vào `V2AppLayout.desktop.tsx` & `V2AdminLayout.desktop.tsx` qua prop `renderClock` của `V2RightPanel` -> `V2StatusBar` -> `V2StatusBarUtilities`.
- **Thành phần chính**:
  - `CalendarPopoverWidget` (Organism): `V2Popover` 2 cột (trái `V2Calendar` có `eventDates` dot indicator + nút "Hôm nay"; phải `CalendarEventList` / `CalendarEventDetail` / `CalendarEventForm`).
  - `CalendarEventDetail`: Nhúng `V2AttachmentsPanel` (`createV2OwnerFilesApi('/api/v2/calendar-events/:id/attachments')`) hỗ trợ multi-upload, preview (`V2FilePreviewPanel`), download, xóa.
  - `CalendarEventForm`: Hỗ trợ chọn sẵn nhiều file qua `V2FileUpload` khi tạo mới (tự batch upload sau khi tạo sự kiện).
- **Đồng bộ `/file-attachments`**: `fileAttachments.locale.ts` có `owners.CALENDAR_EVENT`, `useFileAttachmentsPage.tsx` dịch nhãn filter cột `ownerType`.
