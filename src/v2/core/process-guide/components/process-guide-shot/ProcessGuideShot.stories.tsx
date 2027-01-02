import type { Meta, StoryObj } from "@storybook/react";
import { sampleShot } from "../processGuide.sample";
import { ProcessGuideShot } from "./ProcessGuideShot";

const meta: Meta<typeof ProcessGuideShot> = {
  title: "V2/Core/ProcessGuide/ProcessGuideShot",
  component: ProcessGuideShot,
  args: { shot: sampleShot },
};
export default meta;

type Story = StoryObj<typeof ProcessGuideShot>;

export const Default: Story = {};
export const Full: Story = { args: { full: true } };
