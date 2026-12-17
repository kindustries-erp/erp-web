import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseFinancials.locale";
import {
  linkedInvoice,
  settlement,
} from "../mocks/garageCaseFinancials.fixture";
import { GarageCaseDocumentKind } from "../garageCaseFinancials.type";
import { GarageCaseDocumentSummary } from "./GarageCaseDocumentSummary";

const meta: Meta<typeof GarageCaseDocumentSummary> = {
  title: "Core/CasesGarage/GarageCaseDocumentSummary",
  component: GarageCaseDocumentSummary,
  args: { onClose: () => undefined },
};

export default meta;

type Story = StoryObj<typeof GarageCaseDocumentSummary>;

export const Settlement: Story = {
  args: {
    document: {
      kind: GarageCaseDocumentKind.SETTLEMENT,
      record: settlement(),
    },
  },
};
export const DeletedInvoice: Story = {
  args: {
    document: {
      kind: GarageCaseDocumentKind.INVOICE,
      record: linkedInvoice({ isInvoiceDeleted: true }),
    },
  },
};
