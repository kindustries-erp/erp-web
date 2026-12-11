import type { Meta, StoryObj } from "@storybook/react";

import "../../../vehicle-receptions.locale";
import { ReceptionStatus } from "../../../domain/types/vehicleReception.types";
import { ReceptionStatusBadge } from "./ReceptionStatusBadge";

const meta: Meta<typeof ReceptionStatusBadge> = {
  title: "Core/VehicleReceptions/ReceptionStatusBadge",
  component: ReceptionStatusBadge,
  tags: ["autodocs"],
  args: { status: ReceptionStatus.DRAFT },
  argTypes: {
    status: { control: "select", options: Object.values(ReceptionStatus) },
  },
};

export default meta;
type Story = StoryObj<typeof ReceptionStatusBadge>;

export const Draft: Story = {};
export const Received: Story = { args: { status: ReceptionStatus.RECEIVED } };
export const Delivered: Story = { args: { status: ReceptionStatus.DELIVERED } };
