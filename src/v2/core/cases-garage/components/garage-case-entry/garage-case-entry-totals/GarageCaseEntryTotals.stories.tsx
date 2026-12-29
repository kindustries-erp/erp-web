import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  caseDetail,
  quoteDetail,
} from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseQuoteDraft } from "../garageCaseEntryQuote.helper";
import { GarageCaseEntryTotals } from "./GarageCaseEntryTotals";

const record = caseDetail({
  origin: "NATIVE",
  quoteDetail: quoteDetail({
    isInsuranceVehicle: true,
    deductibleAmount: 500_000,
  }),
});

function Demo({ editing }: { editing: boolean }) {
  const [draft, setDraft] = React.useState(() =>
    createGarageCaseQuoteDraft(record),
  );
  return (
    <div className="max-w-sm">
      <GarageCaseEntryTotals
        record={record}
        draft={editing ? draft : undefined}
        preTaxAmount={2_000_000}
        linesWithTax={2_160_000}
        showTax
        onChange={setDraft}
      />
    </div>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Core/CasesGarage/GarageCaseEntryTotals",
  component: Demo,
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const View: Story = { args: { editing: false } };

export const Editing: Story = { args: { editing: true } };
