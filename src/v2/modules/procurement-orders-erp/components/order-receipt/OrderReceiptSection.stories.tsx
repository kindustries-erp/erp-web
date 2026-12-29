import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { OrderErpDetail } from "../../api/orderReceiptApi";
import "../../procurementOrdersErp.locale";
import { OrderReceiptSection } from "./OrderReceiptSection";

const meta: Meta<typeof OrderReceiptSection> = {
  title: "V2/Modules/ProcurementOrdersErp/OrderReceiptSection",
  component: OrderReceiptSection,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof OrderReceiptSection>;

export const Default: Story = {
  args: {
    order: {
      id: "o1",
      status: "ISSUED",
      supplierInvoiceId: null,
      supplierInvoiceNo: null,
      lines: [
        { id: "l1", lineType: "ASSET", itemName: "Máy nén khí", qtyOrdered: 2 },
      ],
      acceptances: [],
    } as unknown as OrderErpDetail,
  },
};
