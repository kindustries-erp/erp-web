import type { Meta, StoryObj } from "@storybook/react";
import {
  WORKSHOP_FIXTURE_NOW,
  workshopReceptionFixture,
} from "../../workshop/garageWorkshop.fixtures";
import { GarageWorkshopReceptionCard } from "./GarageWorkshopReceptionCard";

const meta: Meta<typeof GarageWorkshopReceptionCard> = {
  title: "Core/CasesGarage/GarageWorkshopReceptionCard",
  component: GarageWorkshopReceptionCard,
  tags: ["autodocs"],
  args: { item: workshopReceptionFixture(), now: WORKSHOP_FIXTURE_NOW },
  decorators: [
    (Story) => (
      <div className="w-72 p-4">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof GarageWorkshopReceptionCard>;

export const Received: Story = {};

export const DraftWithoutVehicle: Story = {
  args: {
    item: workshopReceptionFixture({
      status: "DRAFT",
      receivedAt: null,
      vehicleBrandName: null,
      vehicleModelName: null,
      customerRequest: null,
    }),
  },
};
