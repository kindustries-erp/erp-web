import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { caseDetail } from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseHeaderDraft } from "../garageCaseEntryHeader.helper";
import { GarageCaseEntryHeader } from "./GarageCaseEntryHeader";

const record = caseDetail({
  origin: "KGARA_SYNC",
  diagnosis: "Kèn yếu, gạt mưa mòn",
  receivedAt: "2026-12-01T01:44:00.000Z",
  overriddenFields: ["diagnosis"],
});

function Demo({ editing }: { editing: boolean }) {
  const [draft, setDraft] = React.useState(() =>
    createGarageCaseHeaderDraft(record),
  );
  return (
    <div className="max-w-3xl">
      <GarageCaseEntryHeader
        record={record}
        draft={editing ? draft : undefined}
        onChange={setDraft}
        onRevert={() => undefined}
      />
    </div>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Core/CasesGarage/GarageCaseEntryHeader",
  component: Demo,
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const View: Story = { args: { editing: false } };

export const Editing: Story = { args: { editing: true } };
