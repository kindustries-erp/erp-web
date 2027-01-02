import type { Meta, StoryObj } from "@storybook/react";
import { sampleSteps } from "../processGuide.sample";
import { ProcessGuideStepList } from "./ProcessGuideStepList";

const meta: Meta<typeof ProcessGuideStepList> = {
  title: "V2/Core/ProcessGuide/ProcessGuideStepList",
  component: ProcessGuideStepList,
  args: { steps: sampleSteps, onSelect: () => {} },
};
export default meta;

type Story = StoryObj<typeof ProcessGuideStepList>;

export const Default: Story = {};
export const Outdated: Story = {
  args: { steps: [{ ...sampleSteps[0], outdated: true }, sampleSteps[1]] },
};
