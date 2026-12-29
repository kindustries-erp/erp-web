import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseSettlement.locale";
import { settlementResult } from "../mocks/garageCaseSettlement.fixture";
import { GarageSettlementPreview } from "./GarageSettlementPreview";

const meta: Meta<typeof GarageSettlementPreview> = {
  title: "Core/CasesGarage/GarageSettlementPreview",
  component: GarageSettlementPreview,
  args: {
    title: "save",
    direction: "RECEIVABLE",
    result: settlementResult(),
    loading: false,
  },
};

export default meta;

type Story = StoryObj<typeof GarageSettlementPreview>;

export const Default: Story = {};
export const Invalid: Story = { args: { error: "Chọn dòng sao kê" } };
