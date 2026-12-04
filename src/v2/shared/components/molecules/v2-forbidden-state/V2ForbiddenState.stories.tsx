import type { Meta, StoryObj } from "@storybook/react";
import { V2ForbiddenState } from "./V2ForbiddenState";

const meta: Meta<typeof V2ForbiddenState> = {
  title: "Components/Molecules/V2ForbiddenState",
  component: V2ForbiddenState,
  parameters: { layout: "centered" },
};

export default meta;
type Story = StoryObj<typeof V2ForbiddenState>;

export const Default: Story = {
  args: {
    onGoHome: () => {},
  },
};

export const AdminRestricted: Story = {
  args: {
    title: "Khu vực giới hạn Quản trị",
    description:
      "Tài khoản của bạn không có thẩm quyền truy cập cổng quản trị. Vui lòng quay lại không gian nghiệp vụ.",
    actionLabel: "Quay lại không gian làm việc",
    onGoHome: () => {},
  },
};

export const WithoutAction: Story = {
  args: {
    onGoHome: null,
  },
};
