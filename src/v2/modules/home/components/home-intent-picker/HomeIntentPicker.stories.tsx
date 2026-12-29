import type { Meta, StoryObj } from "@storybook/react";
import { INTENTS_FIXTURE } from "../home-intent-list/HomeIntentList.fixture.data";
import { HomeIntentPicker } from "./HomeIntentPicker";

const meta: Meta<typeof HomeIntentPicker> = {
  title: "Modules/Home/HomeIntentPicker",
  component: HomeIntentPicker,
  tags: ["autodocs"],
  args: { intents: INTENTS_FIXTURE, value: null, onChange: () => undefined },
};

export default meta;
type Story = StoryObj<typeof HomeIntentPicker>;

export const Default: Story = {};
export const Selected: Story = { args: { value: INTENTS_FIXTURE[0].id } };
