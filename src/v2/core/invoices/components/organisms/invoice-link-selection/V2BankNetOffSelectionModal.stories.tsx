import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { BankTransactionLinkDto } from "../../../api/linkSources/linkSourceDto";
import { V2BankNetOffSelectionModal } from "./V2BankNetOffSelectionModal";

const seeded = () => {
  const client = new QueryClient();
  const rows: BankTransactionLinkDto[] = [
    {
      id: "txn-1",
      transDate: "2026-10-26",
      referenceNumber: "UNC-100",
      correspondentName: "NCC An Phát",
      debitAmount: 1_000_000,
      creditAmount: 0,
      netOffAmount: 400_000,
    },
    {
      id: "txn-2",
      transDate: "2026-10-27",
      referenceNumber: "UNC-200",
      correspondentName: "NCC Hòa Bình",
      debitAmount: 500_000,
      creditAmount: 0,
      netOffAmount: 0,
    },
  ];
  client.setQueryData(
    [
      "finance-invoices",
      "link-sources",
      "bank-transactions",
      "BANK",
      { page: 1, pageSize: 20, search: "" },
    ],
    { items: rows, total: rows.length, page: 1, pageSize: 20, totalPages: 1 },
  );
  return client;
};

const meta: Meta<typeof V2BankNetOffSelectionModal> = {
  title: "Core/Invoices/V2BankNetOffSelectionModal",
  component: V2BankNetOffSelectionModal,
  decorators: [
    (Story) => (
      <QueryClientProvider client={seeded()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    open: true,
    side: "PAYMENT",
    invoiceId: "inv-1",
    onClose: () => undefined,
    onSelect: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof V2BankNetOffSelectionModal>;

export const Default: Story = {};

export const WithExistingLinked: Story = {
  args: { existingTxnIds: ["txn-2"] },
};
