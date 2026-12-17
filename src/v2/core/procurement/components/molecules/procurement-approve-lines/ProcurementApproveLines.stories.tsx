import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ProcurementApi } from "../../../procurement.types";
import { ProcurementApproveLines } from "./ProcurementApproveLines";

const api = (lines: unknown[]) =>
  ({ get: async () => ({ lines }) }) as unknown as ProcurementApi<unknown>;

const meta: Meta<typeof ProcurementApproveLines> = {
  title: "Core/Procurement/ProcurementApproveLines",
  component: ProcurementApproveLines,
  args: { documentId: "r1" },
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <div className="w-96 p-4">
          <Story />
        </div>
      </QueryClientProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ProcurementApproveLines>;

export const WithLines: Story = {
  args: {
    queryKey: "story-approve-lines",
    api: api([
      {
        id: "l1",
        lineType: "GOODS",
        itemName: "Lọc dầu",
        qtyRequested: "2",
        estUnitPrice: "150000",
      },
    ]),
  },
};

export const NoLines: Story = {
  args: { queryKey: "story-approve-empty", api: api([]) },
};
