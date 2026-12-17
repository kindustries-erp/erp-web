import type { Meta, StoryObj } from "@storybook/react";
import { GaragePrintHeader } from "./GaragePrintHeader";
import { GarageExpectedProfitPrintSheet } from "./GarageExpectedProfitPrintSheet";
import { GarageRepairQuotePrintSheet } from "./GarageRepairQuotePrintSheet";
import { printCase } from "./mocks/garageCasePrint.fixture";

const meta: Meta = { title: "Core/CasesGarage/GarageCasePrint" };

export default meta;

const header = (
  <GaragePrintHeader
    companyName="Garage Demo"
    address="12 Nguyễn Văn Linh, Quận 7"
    phone="0900 000 000"
  />
);

export const RepairQuote: StoryObj = {
  render: () => (
    <GarageRepairQuotePrintSheet record={printCase()} header={header} />
  ),
};

export const ExpectedProfit: StoryObj = {
  render: () => (
    <GarageExpectedProfitPrintSheet record={printCase()} header={header} />
  ),
};
