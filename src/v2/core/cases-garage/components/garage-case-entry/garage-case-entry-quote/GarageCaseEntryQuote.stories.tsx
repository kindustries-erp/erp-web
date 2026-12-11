import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  caseDetail,
  quoteDetail,
} from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseQuoteDraft } from "../garageCaseEntryQuote.helper";
import { GarageCaseEntryQuote } from "./GarageCaseEntryQuote";

const record = caseDetail({
  origin: "NATIVE",
  insurerReceivableAmount: 2_000_000,
  quoteDetail: quoteDetail({
    isInsuranceVehicle: true,
    driverName: "Nguyễn Văn An",
    deductibleAmount: 500_000,
    brokerName: "Trần Bình",
    brokerCommissionAmount: 150_000,
  }),
});

function Demo({ editing }: { editing: boolean }) {
  const [draft, setDraft] = React.useState(() =>
    createGarageCaseQuoteDraft(record),
  );
  return (
    <div className="max-w-3xl">
      <GarageCaseEntryQuote
        record={record}
        draft={editing ? draft : undefined}
        onChange={setDraft}
      />
    </div>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Core/CasesGarage/GarageCaseEntryQuote",
  component: Demo,
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const View: Story = { args: { editing: false } };

export const Editing: Story = { args: { editing: true } };
