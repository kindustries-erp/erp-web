import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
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

/** Phiếu tạo trên ERP: phần báo giá sửa được. */
const nativeRecord = { ...record, origin: "NATIVE" as const };

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, enabled: false } },
});

function Demo({ editing, native }: { editing: boolean; native?: boolean }) {
  const source = native ? nativeRecord : record;
  const [draft, setDraft] = React.useState(() =>
    createGarageCaseEntryDraft(source),
  );
  const seq = React.useRef(0);
  const form = {
    draft,
    errors: null,
    onHeaderChange: (header: typeof draft.header) =>
      setDraft((d) => ({ ...d, header })),
    onQuoteChange: (quote: typeof draft.quote) =>
      setDraft((d) => ({ ...d, quote })),
    onLinesChange: (lines: typeof draft.lines) =>
      setDraft((d) => ({ ...d, lines })),
    onQuoteAndLinesChange: (
      quote: typeof draft.quote,
      lines: typeof draft.lines,
    ) => setDraft((d) => ({ ...d, quote, lines })),
    onAddLine: (type?: string) => {
      seq.current += 1;
      setDraft((d) => ({
        ...d,
        lines: [...d.lines, createNewGarageCaseLineDraft(seq.current, type)],
      }));
    },
  };
  return (
    <div className="max-w-7xl">
      <GarageCaseEntryView
        record={source}
        form={editing ? form : undefined}
        onRevert={editing ? undefined : () => undefined}
      />
    </div>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Core/CasesGarage/GarageCaseEntryView",
  component: Demo,
  // Ô số điện thoại tìm khách qua react-query
  decorators: [
    (Story) => (
      <QueryClientProvider client={queryClient}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const View: Story = { args: { editing: false } };

export const Editing: Story = { args: { editing: true } };

/** Phiếu NATIVE đang sửa: panel báo giá nhập được (nhãn bên trái, ô bên phải). */
export const NativeEditing: Story = { args: { editing: true, native: true } };
