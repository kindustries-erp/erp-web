import type { Meta, StoryObj } from "@storybook/react";
import {
  WORKSHOP_FIXTURE_NOW,
  workshopCaseFixture,
  workshopReceptionFixture,
} from "../../workshop/garageWorkshop.fixtures";
import { GarageWorkshopEntryCard } from "./GarageWorkshopEntryCard";

const meta: Meta<typeof GarageWorkshopEntryCard> = {
  title: "Core/CasesGarage/GarageWorkshopEntryCard",
  component: GarageWorkshopEntryCard,
  tags: ["autodocs"],
  args: {
    entry: { kind: "case", item: workshopCaseFixture() },
    now: WORKSHOP_FIXTURE_NOW,
    onOpen: () => {},
  },
  decorators: [
    (Story) => (
      <div className="w-72 p-4">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof GarageWorkshopEntryCard>;

export const ServiceCase: Story = {};

export const Reception: Story = {
  args: { entry: { kind: "reception", item: workshopReceptionFixture() } },
};
