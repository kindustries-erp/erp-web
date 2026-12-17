import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GarageCaseVoucherCreateModal } from "./GarageCaseVoucherCreateModal";

/** Chỉ hiện form điền sẵn; bấm Lưu trong story sẽ gọi API thật nên không bấm. */
const meta: Meta<typeof GarageCaseVoucherCreateModal> = {
  title: "Modules/CasesGarage/GarageCaseVoucherCreateModal",
  component: GarageCaseVoucherCreateModal,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    caseId: "case-1",
    onClose: () => undefined,
    context: {
      caseCode: "GR-PDV2612-0001",
      licensePlate: "30A-123.45",
      customerName: "Anh Minh",
      outstanding: 2_500_000,
    },
  },
};

export default meta;
type Story = StoryObj<typeof GarageCaseVoucherCreateModal>;

export const Receipt: Story = {};

export const NothingOutstanding: Story = {
  args: {
    context: {
      caseCode: "GR-PDV2612-0002",
      licensePlate: "29C-678.90",
      customerName: "Chị Lan",
      outstanding: 0,
    },
  },
};

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
