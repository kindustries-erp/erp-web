import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { caseLine } from "../../garage-case-quote/mocks/garageQuote.fixture";
import {
  createGarageCaseLineDraft,
  createNewGarageCaseLineDraft,
} from "../garageCaseEntryLines.helper";
import { GarageCaseEntryLines } from "./GarageCaseEntryLines";

const lines = [
  caseLine({ id: "a", productName: "Kèn", quantity: 1, unitPrice: 650_000 }),
  caseLine({
    id: "b",
    lineNumber: 2,
    productCode: "DV-000295",
    productName: "Công sửa chữa, thay thế phụ tùng",
    productTypeCode: "DV",
    unitName: "Công",
    quantity: 1,
    unitPrice: 1_200_000,
    overriddenFields: ["unitPrice"],
  }),
];

function Demo({ editing }: { editing: boolean }) {
  const [drafts, setDrafts] = React.useState(() =>
    lines.map((line) => createGarageCaseLineDraft(line)),
  );
  const seq = React.useRef(0);
  return (
    <GarageCaseEntryLines
      lines={lines}
      drafts={editing ? drafts : undefined}
      onChange={setDrafts}
      onAdd={() => {
        seq.current += 1;
        setDrafts((rows) => [
          ...rows,
          createNewGarageCaseLineDraft(seq.current),
        ]);
      }}
      onRevertLine={() => undefined}
    />
  );
}

const meta: Meta<typeof Demo> = {
  title: "Core/CasesGarage/GarageCaseEntryLines",
  component: Demo,
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const View: Story = { args: { editing: false } };

export const Editing: Story = { args: { editing: true } };
