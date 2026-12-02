import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  caseDetail,
  caseLine,
} from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseEntryDraft } from "../garageCaseEntryDraft.helper";
import { createNewGarageCaseLineDraft } from "../garageCaseEntryLines.helper";
import { GarageCaseEntryView } from "./GarageCaseEntryView";

const record = caseDetail({
  origin: "KGARA_SYNC",
  diagnosis: "Kèn yếu",
  overriddenFields: ["diagnosis"],
  services: [
    caseLine({ id: "a", overriddenFields: ["quantity"] }),
    caseLine({
      id: "b",
      lineNumber: 2,
      productCode: "DV-000295",
      productName: "Công thay kèn",
      productTypeCode: "DV",
      unitName: "Công",
      quantity: 1,
      unitPrice: 250_000,
    }),
  ],
});

function Demo({ editing }: { editing: boolean }) {
  const [draft, setDraft] = React.useState(() =>
    createGarageCaseEntryDraft(record),
  );
  const seq = React.useRef(0);
  const form = {
    draft,
    errors: null,
    onHeaderChange: (header: typeof draft.header) =>
      setDraft((d) => ({ ...d, header })),
    onLinesChange: (lines: typeof draft.lines) =>
      setDraft((d) => ({ ...d, lines })),
    onAddLine: (type?: string) => {
      seq.current += 1;
      setDraft((d) => ({
        ...d,
        lines: [...d.lines, createNewGarageCaseLineDraft(seq.current, type)],
      }));
    },
  };
  return (
    <div className="max-w-5xl">
      <GarageCaseEntryView
        record={record}
        form={editing ? form : undefined}
        onRevert={editing ? undefined : () => undefined}
      />
    </div>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Core/CasesGarage/GarageCaseEntryView",
  component: Demo,
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const View: Story = { args: { editing: false } };

export const Editing: Story = { args: { editing: true } };
