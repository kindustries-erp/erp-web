import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseHistory.locale";
import { GarageCaseHistoryView } from "./GarageCaseHistoryView";

const meta: Meta<typeof GarageCaseHistoryView> = {
  title: "Core/CasesGarage/GarageCaseHistoryView",
  component: GarageCaseHistoryView,
};

export default meta;

type Story = StoryObj<typeof GarageCaseHistoryView>;

export const WithMilestones: Story = {
  args: {
    items: [
      {
        id: "completed",
        action: "Hoàn thành sửa chữa",
        timestamp: "10/11/2026 08:00",
        variant: "success",
      },
      {
        id: "received",
        action: "Tiếp nhận xe, lập phiếu",
        timestamp: "01/11/2026 08:00",
      },
    ],
  },
};
export const Loading: Story = {};
export const Failed: Story = { args: { failed: true } };
