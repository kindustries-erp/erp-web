import type { Meta, StoryObj } from "@storybook/react";
import { caseDetail } from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createEmptyGarageCaseQuoteDraft } from "../garageCaseEntryQuote.helper";
import { GarageCaseEntryInvoice } from "./GarageCaseEntryInvoice";

const meta: Meta<typeof GarageCaseEntryInvoice> = {
  title: "Core/CasesGarage/GarageCaseEntryInvoice",
  component: GarageCaseEntryInvoice,
  args: { record: caseDetail() },
};
export default meta;
type Story = StoryObj<typeof GarageCaseEntryInvoice>;

export const View: Story = {};
export const Edit: Story = {
  args: {
    quoteDraft: createEmptyGarageCaseQuoteDraft(),
    onQuoteChange: () => {},
  },
};
