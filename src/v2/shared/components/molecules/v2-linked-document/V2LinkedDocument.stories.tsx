import type { Meta, StoryObj } from "@storybook/react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2LinkedDocument } from "./V2LinkedDocument";

const meta: Meta<typeof V2LinkedDocument> = {
  title: "Components/Molecules/V2LinkedDocument",
  component: V2LinkedDocument,
  tags: ["autodocs"],
  args: { code: "TN-20261214-001", onOpen: () => {} },
};

export default meta;
type Story = StoryObj<typeof V2LinkedDocument>;

export const Default: Story = {};

export const WithStatus: Story = {
  args: { status: <V2Badge variant="outline">DRAFT</V2Badge> },
};

/** Không mở được (đang sửa hoặc thiếu quyền): chỉ chữ và nút sao chép. */
export const ReadOnly: Story = { args: { onOpen: undefined } };
