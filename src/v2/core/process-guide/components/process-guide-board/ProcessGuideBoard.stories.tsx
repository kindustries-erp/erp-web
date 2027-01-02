import type { Meta, StoryObj } from "@storybook/react";
import { sampleBoard } from "../processGuide.sample";
import { ProcessGuideBoard } from "./ProcessGuideBoard";

const meta: Meta<typeof ProcessGuideBoard> = {
  title: "V2/Core/ProcessGuide/ProcessGuideBoard",
  component: ProcessGuideBoard,
  args: { ...sampleBoard, onSelect: () => {} },
};
export default meta;

type Story = StoryObj<typeof ProcessGuideBoard>;

export const Default: Story = {};
export const Active: Story = { args: { activeId: "create" } };
