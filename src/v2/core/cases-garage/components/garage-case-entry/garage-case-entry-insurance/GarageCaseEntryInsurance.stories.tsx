import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  caseDetail,
  quoteDetail,
} from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseQuoteDraft } from "../garageCaseEntryQuote.helper";
import "../garageCaseEntry.locale";
import { GarageCaseEntryInsurance } from "./GarageCaseEntryInsurance";

const insuredRecord = caseDetail({
  origin: "NATIVE",
  insurerReceivableAmount: 8_000_000,
  quoteDetail: quoteDetail({
    isInsuranceVehicle: true,
    assessorName: "Trần Minh",
    deductibleAmount: 500_000,
    penaltyAmount: 200_000,
    insurerCommissionAmount: 440_000,
    discountRate: 5,
  }),
});

const plainRecord = caseDetail({
  origin: "NATIVE",
  quoteDetail: quoteDetail({ isInsuranceVehicle: false }),
});

function Demo({
  editing,
  insured = true,
}: {
  editing: boolean;
  insured?: boolean;
}) {
  const source = insured ? insuredRecord : plainRecord;
  const [draft, setDraft] = React.useState(() =>
    createGarageCaseQuoteDraft(source),
  );
  return (
    <div className="max-w-3xl">
      <GarageCaseEntryInsurance
        record={source}
        draft={editing ? draft : undefined}
        preTaxAmount={10_000_000}
        linesWithTax={11_000_000}
        onChange={setDraft}
      />
    </div>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Core/CasesGarage/GarageCaseEntryInsurance",
  component: Demo,
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const View: Story = { args: { editing: false, insured: true } };

export const Editing: Story = { args: { editing: true, insured: true } };

export const DisabledInsurance: Story = {
  args: { editing: true, insured: false },
};
