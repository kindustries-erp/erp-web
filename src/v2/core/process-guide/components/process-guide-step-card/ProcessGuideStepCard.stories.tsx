import type { Meta, StoryObj } from "@storybook/react";
import { sampleSteps } from "../processGuide.sample";
import { ProcessGuideStepCard } from "./ProcessGuideStepCard";

const meta: Meta<typeof ProcessGuideStepCard> = {
  title: "V2/Core/ProcessGuide/ProcessGuideStepCard",
  component: ProcessGuideStepCard,
  args: { step: sampleSteps[0], followUps: [sampleSteps[1]], onZoom: () => {} },
};
export default meta;

type Story = StoryObj<typeof ProcessGuideStepCard>;

export const Default: Story = {};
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
