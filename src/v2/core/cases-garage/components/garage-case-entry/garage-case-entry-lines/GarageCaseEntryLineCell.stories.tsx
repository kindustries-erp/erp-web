import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { caseLine } from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseLineDraft } from "../garageCaseEntryLines.helper";
import "../garageCaseEntry.locale";
import { GarageCaseEntryLineCell } from "./GarageCaseEntryLineCell";
import { GarageEntryLineColumn } from "./GarageCaseEntryLines.columns";

const original = caseLine({ id: "a", overriddenFields: ["unitPrice"] });

/** Một hàng ghép đủ các ô, để xem từng kiểu ô ở chế độ xem và sửa. */
function Demo({ editing }: { editing: boolean }) {
  const [draft, setDraft] = React.useState(() =>
    createGarageCaseLineDraft(original),
  );
  return (
    <div className="flex flex-row flex-wrap items-center gap-3 text-sm">
      {Object.values(GarageEntryLineColumn).map((column) => (
        <div key={column} className="min-w-24">
          <GarageCaseEntryLineCell
            column={column}
            draft={draft}
            index={0}
            original={original}
            editing={editing}
            onChange={setDraft}
            onRemove={() => undefined}
            onRevert={() => undefined}
          />
        </div>
      ))}
    </div>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Core/CasesGarage/GarageCaseEntryLineCell",
  component: Demo,
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const View: Story = { args: { editing: false } };

export const Editing: Story = { args: { editing: true } };
