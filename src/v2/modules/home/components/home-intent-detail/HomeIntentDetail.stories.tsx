import type { Meta, StoryObj } from "@storybook/react";
import { INTENTS_FIXTURE } from "../home-intent-list/HomeIntentList.fixture.data";
import { HomeIntentDetail } from "./HomeIntentDetail";

const meta: Meta<typeof HomeIntentDetail> = {
  title: "Modules/Home/HomeIntentDetail",
  component: HomeIntentDetail,
  tags: ["autodocs"],
  args: { intent: INTENTS_FIXTURE[0] },
};

export default meta;
type Story = StoryObj<typeof HomeIntentDetail>;

export const Default: Story = {};
