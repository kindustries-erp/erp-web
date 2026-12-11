import type { Meta, StoryObj } from "@storybook/react";

import "../../../vehicle-receptions.locale";
import { angle, photo } from "../../../test/vehicleReception.fixtures";
import { ReceptionPhotoPanel } from "./ReceptionPhotoPanel";

const meta: Meta<typeof ReceptionPhotoPanel> = {
  title: "Core/VehicleReceptions/ReceptionPhotoPanel",
  component: ReceptionPhotoPanel,
  tags: ["autodocs"],
  args: {
    angles: [
      angle(),
      angle({ id: "a2", code: "DASHBOARD", name: "Taplo", isRequired: true }),
    ],
    photos: [photo(), photo({ id: "p2", angle: "OTHER", angleName: null })],
    photoSrcs: {},
    editable: true,
    onUpload: () => undefined,
    onDelete: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof ReceptionPhotoPanel>;

export const Editable: Story = {};
export const ReadOnly: Story = { args: { editable: false } };
export const Empty: Story = { args: { photos: [] } };
