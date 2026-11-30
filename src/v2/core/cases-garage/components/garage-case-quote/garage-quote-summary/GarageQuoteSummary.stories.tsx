import type { Meta, StoryObj } from "@storybook/react";
import "../../../garageCases.locale";
import { caseDetail, quoteDetail } from "../mocks/garageQuote.fixture";
import { GarageQuoteSummary } from "./GarageQuoteSummary";

const meta: Meta<typeof GarageQuoteSummary> = {
  title: "Core/CasesGarage/GarageQuoteSummary",
  component: GarageQuoteSummary,
};

export default meta;

type Story = StoryObj<typeof GarageQuoteSummary>;

export const Default: Story = { args: { record: caseDetail() } };
export const Insurance: Story = {
  args: {
    record: caseDetail({
      quoteDetail: quoteDetail({
        isInsuranceVehicle: true,
        deductibleAmount: 500_000,
        assessorName: "Giám định mẫu",
        insurerCommissionAmount: 200_000,
      }),
    }),
  },
};
