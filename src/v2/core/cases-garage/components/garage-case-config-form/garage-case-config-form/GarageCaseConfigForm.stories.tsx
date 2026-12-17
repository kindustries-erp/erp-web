import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import "../../garage-case-side-panel/garageCaseSidePanel.locale";
import "../garageCaseConfigForm.locale";
import type { GarageCaseDetail } from "../../../cases";
import { caseDetail } from "../../garage-case-quote/mocks/garageQuote.fixture";
import { CATEGORIES } from "../../garage-cases-table/mocks/garageCaseColumns.fixture";
import { attributeDefs } from "../../garage-case-side-panel/mocks/garageCaseSidePanel.fixture";
import { createGarageCaseConfigDraft } from "../garageCaseConfigDraft.helper";
import { GarageCaseConfigForm } from "./GarageCaseConfigForm";

const options = { categories: CATEGORIES, attributeDefs: attributeDefs() };

function Demo({ record }: { record: GarageCaseDetail }) {
  const [baseline] = React.useState(() =>
    createGarageCaseConfigDraft(record, options),
  );
  const [draft, setDraft] = React.useState(baseline);
  return (
    <GarageCaseConfigForm
      record={record}
      options={options}
      baseline={baseline}
      draft={draft}
      onChange={setDraft}
    />
  );
}

const meta: Meta<typeof Demo> = {
  title: "Core/CasesGarage/GarageCaseConfigForm",
  component: Demo,
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const Default: Story = { args: { record: caseDetail() } };

export const OjAccount: Story = {
  args: { record: caseDetail({ accountKey: "OJ", ojHasInvoice: true }) },
};
