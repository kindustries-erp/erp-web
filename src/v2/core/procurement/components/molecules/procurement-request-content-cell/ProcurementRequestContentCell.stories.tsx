import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ProcurementRequestRow } from "../../../procurement.types";
import { ProcurementRequestContentCell } from "./ProcurementRequestContentCell";

const row = (attachmentCount: number, lineCount: number) =>
  ({
    id: "r1",
    requestNo: "GDNM-20261208-001",
    attachmentCount,
    lineCount,
    estimatedTotal: lineCount ? "1500000" : "0",
  }) as ProcurementRequestRow;

const meta: Meta<typeof ProcurementRequestContentCell> = {
  title: "Core/Procurement/ProcurementRequestContentCell",
  component: ProcurementRequestContentCell,
  args: { t: (_, fallback) => fallback },
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <div className="w-64 p-4">
          <Story />
        </div>
      </QueryClientProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ProcurementRequestContentCell>;

export const FilesAndLines: Story = { args: { row: row(2, 3) } };
export const FilesOnly: Story = { args: { row: row(5, 0) } };
export const Empty: Story = { args: { row: row(0, 0) } };
