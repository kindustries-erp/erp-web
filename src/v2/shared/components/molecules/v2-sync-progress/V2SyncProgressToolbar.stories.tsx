import type { Meta, StoryObj } from "@storybook/react";
import { V2SyncProgressToolbar } from "./V2SyncProgressToolbar";

const meta: Meta<typeof V2SyncProgressToolbar> = {
  title: "Components/Molecules/V2SyncProgressToolbar",
  component: V2SyncProgressToolbar,
  args: {
    filter: "all",
    onFilterChange: () => undefined,
    total: 12,
    issueCount: 0,
    follow: true,
    onFollowChange: () => undefined,
    copyText: "[06:22:11] [Phiên] Phiên Cổng Thuế hợp lệ.",
  },
};

export default meta;
type Story = StoryObj<typeof V2SyncProgressToolbar>;

export const Default: Story = {};

/** Có cảnh báo/lỗi, đang lọc riêng dòng lỗi và đã tạm dừng tự cuộn */
export const IssuesPaused: Story = {
  args: { filter: "issues", issueCount: 3, follow: false },
};
