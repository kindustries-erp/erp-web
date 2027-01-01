import type { Meta, StoryObj } from "@storybook/react";
import { GarageReconPeriods } from "./GarageReconPeriods";

const meta: Meta<typeof GarageReconPeriods> = {
  title: "V2/Modules/CasesGarage/GarageReconPeriods",
  component: GarageReconPeriods,
  args: { onOpen: () => undefined },
};
export default meta;

export const Default: StoryObj<typeof GarageReconPeriods> = {};
