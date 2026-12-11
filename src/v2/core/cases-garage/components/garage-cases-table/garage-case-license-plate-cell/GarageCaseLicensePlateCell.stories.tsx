import type { Meta, StoryObj } from "@storybook/react";
import { caseItem } from "../mocks/garageCaseColumns.fixture";
import { GarageCaseLicensePlateCell } from "./GarageCaseLicensePlateCell";

const meta: Meta<typeof GarageCaseLicensePlateCell> = {
  title: "Core/CasesGarage/GarageCaseLicensePlateCell",
  component: GarageCaseLicensePlateCell,
};

export default meta;

type Story = StoryObj<typeof GarageCaseLicensePlateCell>;

export const Default: Story = {
  args: { item: caseItem() },
};

export const Completed: Story = {
  args: {
    item: caseItem({ licensePlate: "51H-888.99", statusName: "Kết thúc" }),
  },
};

export const Empty: Story = {
  args: { item: caseItem({ licensePlate: null }) },
};
