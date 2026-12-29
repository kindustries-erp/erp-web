import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { receiptCandidateFixture as candidate } from "../../../receiptInvoice.fixture";
import { ReceiptInvoiceCandidateTable } from "./ReceiptInvoiceCandidateTable";

const rows = [
  candidate(),
  candidate({ linkId: "k2", documentNo: "0002", priceDiff: 0 }),
];

function Playground() {
  const [picked, setPicked] = React.useState<Record<string, number>>({
    "k1|l1": 6,
  });
  return (
    <ReceiptInvoiceCandidateTable
      rows={rows}
      openQty={10}
      picked={picked}
      onChange={setPicked}
      emptyLabel="Chưa có dòng nào"
    />
  );
}

const meta: Meta<typeof Playground> = {
  title: "V2/core/goods-receipts/ReceiptInvoiceCandidateTable",
  component: Playground,
};
export default meta;

export const Default: StoryObj<typeof Playground> = {};
