import type { Meta, StoryObj } from "@storybook/react";
import { GaragePrintHeader } from "./GaragePrintHeader";
import { GarageExpectedProfitPrintSheet } from "./GarageExpectedProfitPrintSheet";
import { GarageRepairOrderPrintSheet } from "./GarageRepairOrderPrintSheet";
import { GarageRepairQuotePrintSheet } from "./GarageRepairQuotePrintSheet";
import { GarageInsuranceSettlementPrintSheet } from "./GarageInsuranceSettlementPrintSheet";
import {
  insuranceQuoteCase,
  overpaidInsuranceCase,
  printCase,
} from "./mocks/garageCasePrint.fixture";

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

export const OverpaidRepairQuote: StoryObj = {
  render: () => (
    <GarageRepairQuotePrintSheet
      record={printCase({ paidAmount: 5_903_600 })}
      header={header}
    />
  ),
};

/** Khách trả dư, bảo hiểm còn nợ: hai số in riêng, không bù cho nhau. */
export const OverpaidInsuranceSettlement: StoryObj = {
  render: () => (
    <GarageInsuranceSettlementPrintSheet
      record={overpaidInsuranceCase()}
      header={header}
    />
  ),
};

/** Xe thường: mẫu báo giá, chỉ đổi tiêu đề. */
export const CustomerSettlement: StoryObj = {
  render: () => (
    <GarageInsuranceSettlementPrintSheet
      record={printCase({ paidAmount: 1_000_000 })}
      header={header}
    />
  ),
};

export const RepairOrder: StoryObj = {
  render: () => <GarageRepairOrderPrintSheet record={insuranceQuoteCase()} />,
};

export const ExpectedProfit: StoryObj = {
  render: () => (
    <GarageExpectedProfitPrintSheet record={printCase()} header={header} />
  ),
};
