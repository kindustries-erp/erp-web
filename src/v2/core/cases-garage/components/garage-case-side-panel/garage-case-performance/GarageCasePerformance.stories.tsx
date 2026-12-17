import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseSidePanel.locale";
import { grossProfit } from "../../garage-case-quote/mocks/garageQuote.fixture";
import { GarageCasePerformance } from "./GarageCasePerformance";

const meta: Meta<typeof GarageCasePerformance> = {
  title: "Core/CasesGarage/GarageCasePerformance",
  component: GarageCasePerformance,
};

export default meta;

type Story = StoryObj<typeof GarageCasePerformance>;

export const Completed: Story = { args: { grossProfit: grossProfit() } };

export const NotRecorded: Story = {
  args: {
    grossProfit: grossProfit({
      revenue: null,
      cost: null,
      profit: null,
      margin: null,
      costBreakdown: null,
    }),
  },
};
