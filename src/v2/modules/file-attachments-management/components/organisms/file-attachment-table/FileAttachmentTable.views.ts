/** Chế độ xem hệ thống: cột hiển thị cho từng view */
export const fileAttachmentsViewVisibility = {
  overview: {
    fileName: true,
    ownerType: true,
    ownerLabel: true,
    category: true,
    mimeType: true,
    origin: false,
    fileSize: true,
    createdBy: true,
    createdAt: true,
    deletedAt: false,
  },
  all: {
    fileName: true,
    ownerType: true,
    ownerLabel: true,
    category: true,
    mimeType: true,
    origin: true,
    fileSize: true,
    createdBy: true,
    createdAt: true,
    deletedAt: true,
  },
} as const;
