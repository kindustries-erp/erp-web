import type { Meta, StoryObj } from "@storybook/react";
import { sampleSteps } from "../processGuide.sample";
import { ProcessGuideViewer } from "./ProcessGuideViewer";

const meta: Meta<typeof ProcessGuideViewer> = {
  title: "V2/Core/ProcessGuide/ProcessGuideViewer",
  component: ProcessGuideViewer,
  args: { steps: sampleSteps, stepId: "create", onChange: () => {} },
};
export default meta;

type Story = StoryObj<typeof ProcessGuideViewer>;

export const Default: Story = {};
