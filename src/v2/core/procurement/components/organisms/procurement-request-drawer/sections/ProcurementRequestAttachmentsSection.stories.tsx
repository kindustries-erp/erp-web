import type { Meta, StoryObj } from "@storybook/react";
import type { ProcurementDrawerAttachments } from "../../../../procurement.drawer.type";
import { ProcurementRequestAttachmentsSection } from "./ProcurementRequestAttachmentsSection";

// Chỉ story trạng thái tạo mới (tệp chờ): không gọi API.
const attachments = {
  maxFiles: 5,
  categories: ["KHAC", "HOP_DONG", "HOA_DON", "BANG_KE"],
} as ProcurementDrawerAttachments;

const meta: Meta<typeof ProcurementRequestAttachmentsSection> = {
  title: "Core/Procurement/ProcurementRequestAttachmentsSection",
  component: ProcurementRequestAttachmentsSection,
  args: {
    attachments,
    documentId: null,
    status: "DRAFT",
    canUpdate: true,
    saving: false,
    count: 0,
    pendingFiles: [],
    onAddPending: () => undefined,
    onRemovePending: () => undefined,
    onCategoryChange: () => undefined,
    required: true,
  },
};

export default meta;
type Story = StoryObj<typeof ProcurementRequestAttachmentsSection>;

export const Creating: Story = {};
export const MissingRequired: Story = { args: { error: true } };
