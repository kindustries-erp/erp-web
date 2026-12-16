import type { Meta, StoryObj } from "@storybook/react";
import {
  caseDetail,
  quoteDetail,
} from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseQuoteDraft } from "../garageCaseEntryQuote.helper";
import { computeGarageCaseInsuranceFigures } from "../garageCaseInsuranceSplit.helper";
import "../garageCaseEntry.locale";
import { GarageCaseInsuranceBreakdownCard } from "./GarageCaseInsuranceBreakdownCard";

const sample = caseDetail({
  origin: "NATIVE",
  insurerReceivableAmount: 8_000_000,
  quoteDetail: quoteDetail({
    isInsuranceVehicle: true,
    deductibleAmount: 500_000,
    penaltyAmount: 200_000,
    discountRate: 5,
  }),
});

const noDeductions = caseDetail({
  origin: "NATIVE",
  insurerReceivableAmount: 10_000_000,
  quoteDetail: quoteDetail({
    isInsuranceVehicle: true,
    deductibleAmount: 0,
    penaltyAmount: 0,
  }),
});

function Demo({ withDeductions = true }: { withDeductions?: boolean }) {
  const source = withDeductions ? sample : noDeductions;
  return (
    <div className="max-w-xl">
      <GarageCaseInsuranceBreakdownCard
        figures={computeGarageCaseInsuranceFigures(
          source,
          { ...createGarageCaseQuoteDraft(source), wantsInvoice: true },
          10_000_000,
          11_000_000,
        )}
      />
    </div>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Core/CasesGarage/GarageCaseInsuranceBreakdownCard",
  component: Demo,
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const WithDeductions: Story = { args: { withDeductions: true } };

export const NoDeductions: Story = { args: { withDeductions: false } };
