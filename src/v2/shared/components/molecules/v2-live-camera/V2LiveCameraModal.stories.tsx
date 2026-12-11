import type { Meta, StoryObj } from "@storybook/react";

import { V2LiveCameraModal } from "./V2LiveCameraModal";

const meta: Meta<typeof V2LiveCameraModal> = {
  title: "V2/Molecules/V2LiveCameraModal",
  component: V2LiveCameraModal,
  tags: ["autodocs"],
  args: {
    open: true,
    onOpenChange: () => undefined,
    onCapture: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof V2LiveCameraModal>;

/** Trình duyệt sẽ hỏi quyền camera; từ chối thì thấy nút dùng camera của máy */
export const Default: Story = {};
