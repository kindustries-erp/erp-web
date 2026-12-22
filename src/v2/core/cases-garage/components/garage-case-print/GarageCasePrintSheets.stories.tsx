import type { Meta, StoryObj } from "@storybook/react";
import { GaragePrintHeader } from "./GaragePrintHeader";
import { GarageExpectedProfitPrintSheet } from "./GarageExpectedProfitPrintSheet";
import { GarageRepairQuotePrintSheet } from "./GarageRepairQuotePrintSheet";
import { insuranceQuoteCase, printCase } from "./mocks/garageCasePrint.fixture";

const meta: Meta = { title: "Core/CasesGarage/GarageCasePrint" };

export default meta;

const header = (
  <GaragePrintHeader
    companyName="Garage Demo"
    address="CN1: 12 Nguyễn Văn Linh, Quận 7; CN2: 554 Lê Văn Lương, Phường Tân Hưng"
    phone="0900 000 000"
  />
);

export const RepairQuote: StoryObj = {
  render: () => (
    <GarageRepairQuotePrintSheet record={printCase()} header={header} />
  ),
};

export const InsuranceRepairQuote: StoryObj = {
  render: () => (
    <GarageRepairQuotePrintSheet
      record={insuranceQuoteCase()}
      header={header}
    />
  ),
};

export const ExpectedProfit: StoryObj = {
  render: () => (
    <GarageExpectedProfitPrintSheet record={printCase()} header={header} />
  ),
};
