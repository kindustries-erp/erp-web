import type { Meta, StoryObj } from "@storybook/react";

import "../../../vehicle-receptions.locale";
import { receptionDetail } from "../../../test/vehicleReception.fixtures";
import { ReceptionPrintSheet } from "./ReceptionPrintSheet";

const meta: Meta<typeof ReceptionPrintSheet> = {
  title: "Core/VehicleReceptions/ReceptionPrintSheet",
  component: ReceptionPrintSheet,
  tags: ["autodocs"],
  args: {
    detail: receptionDetail({ caseCode: "VV-031226-007" }),
    photoSrcs: {},
    companyName: "Garage Demo",
  },
};

export default meta;
type Story = StoryObj<typeof ReceptionPrintSheet>;

export const Draft: Story = {};
