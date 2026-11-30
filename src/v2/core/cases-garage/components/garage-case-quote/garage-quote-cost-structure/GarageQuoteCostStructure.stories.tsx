import type { Meta, StoryObj } from "@storybook/react";
import "../../../garageCases.locale";
import { grossProfit } from "../mocks/garageQuote.fixture";
import { GarageQuoteCostStructure } from "./GarageQuoteCostStructure";

const meta: Meta<typeof GarageQuoteCostStructure> = {
  title: "Core/CasesGarage/GarageQuoteCostStructure",
  component: GarageQuoteCostStructure,
};

export default meta;

type Story = StoryObj<typeof GarageQuoteCostStructure>;

export const Completed: Story = { args: { grossProfit: grossProfit() } };
export const NotCompleted: Story = {
  args: {
    grossProfit: grossProfit({
      cost: null,
      profit: null,
      costBreakdown: null,
    }),
  },
};
export const Loading: Story = { args: { loading: true } };
