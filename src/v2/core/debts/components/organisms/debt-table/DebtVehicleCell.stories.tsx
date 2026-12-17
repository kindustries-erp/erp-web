import type { Meta, StoryObj } from "@storybook/react";
import { DebtVehicleCell } from "./DebtVehicleCell";

const t = (_key: string, fb?: string) => fb ?? "";

const meta: Meta<typeof DebtVehicleCell> = {
  title: "Core/Debts/DebtVehicleCell",
  component: DebtVehicleCell,
};

export default meta;

type Story = StoryObj<typeof DebtVehicleCell>;

export const WithPlateAndChassis: Story = {
  args: {
    t,
    plate: "30A-12345",
    chassis: "RLNVF123456789",
    onDetailClick: () => undefined,
  },
};

export const WithoutChassis: Story = {
  args: {
    t,
    plate: "51H-99999",
  },
};
