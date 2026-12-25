import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  proposalChoices,
  type ProposalChoices,
} from "../../../domain/receiptInvoiceDocument";
import { receiptProposalFixture as proposal } from "../../../receiptInvoice.fixture";
import { ReceiptInvoiceProposalTable } from "./ReceiptInvoiceProposalTable";

function Playground() {
  const [edits, setEdits] = React.useState<ProposalChoices>({});
  return (
    <ReceiptInvoiceProposalTable
      proposal={proposal}
      choices={proposalChoices(proposal, edits)}
      onChoose={(id, choice) =>
        setEdits((current) => ({ ...current, [id]: choice }))
      }
      emptyLabel="Không còn món nào chờ hóa đơn"
    />
  );
}

const meta: Meta<typeof Playground> = {
  title: "V2/core/goods-receipts/ReceiptInvoiceProposalTable",
  component: Playground,
};
export default meta;

export const Default: StoryObj<typeof Playground> = {};
