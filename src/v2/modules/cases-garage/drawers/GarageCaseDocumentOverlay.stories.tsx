import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  GarageCaseDocumentKind,
  type GarageCaseDocumentRef,
  type GarageSourceDocumentViewerProps,
} from "@/v2/core/cases-garage";
import {
  linkedInvoice,
  settlement,
} from "@/v2/core/cases-garage/components/garage-case-financials/mocks/garageCaseFinancials.fixture";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { GarageCaseDocumentOverlay } from "./GarageCaseDocumentOverlay";

/** Drawer chứng từ gốc giả; app thật ghép drawer hóa đơn, giao dịch V2. */
function FakeViewer({ document }: GarageSourceDocumentViewerProps) {
  return (
    <V2Text as="p" className="mt-4 font-mono text-xs">
      {`${document.kind}:${document.id}`}
    </V2Text>
  );
}

function Demo({ document }: { document: GarageCaseDocumentRef }) {
  const [current, setCurrent] = React.useState<GarageCaseDocumentRef | null>(
    document,
  );
  return (
    <GarageCaseDocumentOverlay
      document={current}
      onClose={() => setCurrent(null)}
      SourceDocumentViewer={FakeViewer}
    />
  );
}

const meta: Meta<typeof Demo> = {
  title: "Modules/CasesGarage/GarageCaseDocumentOverlay",
  component: Demo,
};

export default meta;
type Story = StoryObj<typeof Demo>;

export const Invoice: Story = {
  args: {
    document: { kind: GarageCaseDocumentKind.INVOICE, record: linkedInvoice() },
  },
};

export const Settlement: Story = {
  args: {
    document: { kind: GarageCaseDocumentKind.SETTLEMENT, record: settlement() },
  },
};
