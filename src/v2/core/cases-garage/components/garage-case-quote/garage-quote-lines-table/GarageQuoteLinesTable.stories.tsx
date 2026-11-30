import type { Meta, StoryObj } from "@storybook/react";
import "../../../garageCases.locale";
import { caseLine } from "../mocks/garageQuote.fixture";
import { GarageQuoteLinesTable } from "./GarageQuoteLinesTable";
import { GarageQuoteLineKind } from "./GarageQuoteLinesTable.helper";

const meta: Meta<typeof GarageQuoteLinesTable> = {
  title: "Core/CasesGarage/GarageQuoteLinesTable",
  component: GarageQuoteLinesTable,
};

export default meta;

type Story = StoryObj<typeof GarageQuoteLinesTable>;

export const Parts: Story = {
  args: { kind: GarageQuoteLineKind.PARTS, lines: [caseLine()] },
};
export const InsuranceServices: Story = {
  args: {
    kind: GarageQuoteLineKind.SERVICES,
    lines: [
      caseLine({
        productTypeCode: "DV",
        isInsurance: true,
        insuranceApprovedAmount: 120_000,
      }),
    ],
  },
};
export const Empty: Story = {
  args: { kind: GarageQuoteLineKind.PARTS, lines: [] },
};
