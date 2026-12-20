import type { Meta, StoryObj } from "@storybook/react";
import { HomeToolbar } from "./HomeToolbar";

const meta: Meta<typeof HomeToolbar> = {
  title: "Modules/Home/HomeToolbar",
  component: HomeToolbar,
  tags: ["autodocs"],
  args: {
    search: "",
    onSearchChange: () => undefined,
    activeFlowId: null,
    onSelectFlow: () => undefined,
    activeLaneId: null,
    activeLaneTitle: null,
    onClearLane: () => undefined,
    pdfBusy: false,
    onDownloadPdf: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof HomeToolbar>;

export const Default: Story = {};

export const FlowSelected: Story = {
  args: {
    activeFlowId: "finance",
  },
};
