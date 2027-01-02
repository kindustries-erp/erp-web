import type { Meta, StoryObj } from "@storybook/react";
import { sampleSteps } from "../processGuide.sample";
import { ProcessGuideStepBody } from "./ProcessGuideStepBody";

const meta: Meta<typeof ProcessGuideStepBody> = {
  title: "V2/Core/ProcessGuide/ProcessGuideStepBody",
  component: ProcessGuideStepBody,
  args: { step: sampleSteps[0] },
};
export default meta;

type Story = StoryObj<typeof ProcessGuideStepBody>;

export const Default: Story = {};
export const Auto: Story = { args: { step: sampleSteps[1] } };
export const Outdated: Story = {
  args: { step: { ...sampleSteps[0], outdated: true } },
};
export const Locked: Story = {
  args: {
    step: {
      ...sampleSteps[0],
      open: {
        label: "Mở Phiếu",
        href: "/phieu",
        onOpen: () => {},
        lockedReason: "Bạn chưa có quyền mở trang này",
      },
    },
  },
};
