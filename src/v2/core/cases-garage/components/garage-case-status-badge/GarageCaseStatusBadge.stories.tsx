import type { Meta, StoryObj } from "@storybook/react";
import { GarageCaseStatusBadge } from "./GarageCaseStatusBadge";

const meta: Meta<typeof GarageCaseStatusBadge> = {
  title: "Core/CasesGarage/GarageCaseStatusBadge",
  component: GarageCaseStatusBadge,
};

export default meta;

type Story = StoryObj<typeof GarageCaseStatusBadge>;

export const Completed: Story = { args: { status: "Kết thúc" } };
export const InProgress: Story = { args: { status: "Đang sửa" } };
export const Cancelled: Story = { args: { status: "Đã hủy" } };
export const LongName: Story = {
  args: { status: "Báo giá chờ khách duyệt phụ tùng" },
};
