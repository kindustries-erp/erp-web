import type { Meta, StoryObj } from "@storybook/react";
import { V2AttachmentDetailDrawer } from "./V2AttachmentDetailDrawer";

const meta: Meta<typeof V2AttachmentDetailDrawer> = {
  title: "Components/Organisms/V2AttachmentDetailDrawer",
  component: V2AttachmentDetailDrawer,
};
export default meta;

type Story = StoryObj<typeof V2AttachmentDetailDrawer>;

export const Default: Story = {
  args: {
    open: true,
    onClose: () => {},
    file: {
      id: "att-1",
      ownerType: "CALENDAR_EVENT",
      ownerId: "evt-1",
      category: "KHAC",
      isOriginal: false,
      fileName: "bien-ban-cuoc-hop.txt",
      fileSize: 1024,
      mimeType: "text/plain",
      origin: "V2",
      createdBy: "u1",
      createdAt: "2026-12-02T07:00:00.000Z",
      isDeleted: false,
      deletedAt: null,
      deletedBy: null,
    },
    previewFile: {
      name: "bien-ban-cuoc-hop.txt",
      mimeType: "text/plain",
      text: "Biên bản họp toàn công ty tháng 12",
    },
  },
};
