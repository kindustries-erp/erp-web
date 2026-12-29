import type { Meta, StoryObj } from "@storybook/react";
import { HomeProcessStepper } from "./HomeProcessStepper";
import {
  PROCESS_ACTIONS_FIXTURE,
  PROCESS_STEPS_FIXTURE,
} from "./HomeProcessStepper.fixture.data";

const meta: Meta<typeof HomeProcessStepper> = {
  title: "Modules/Home/HomeProcessStepper",
  component: HomeProcessStepper,
  tags: ["autodocs"],
  args: {
    steps: PROCESS_STEPS_FIXTURE,
    actions: PROCESS_ACTIONS_FIXTURE,
    onViewGuide: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof HomeProcessStepper>;

export const Default: Story = {};
