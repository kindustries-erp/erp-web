import type { Meta, StoryObj } from "@storybook/react";
import { HomeIntentList } from "./HomeIntentList";
import { INTENTS_FIXTURE } from "./HomeIntentList.fixture.data";

const meta: Meta<typeof HomeIntentList> = {
  title: "Modules/Home/HomeIntentList",
  component: HomeIntentList,
  tags: ["autodocs"],
  args: { intents: INTENTS_FIXTURE },
};

export default meta;
type Story = StoryObj<typeof HomeIntentList>;

export const Default: Story = {};
export const Expanded: Story = { args: { initialIntentId: "payment-request" } };
export const Filtered: Story = { args: { query: "trich truoc" } };
