import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GarageCashflowCancelModal } from "./GarageCashflowCancelModal";

const meta: Meta<typeof GarageCashflowCancelModal> = {
  title: "Modules/CashflowVouchersGarage/GarageCashflowCancelModal",
  component: GarageCashflowCancelModal,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    voucher: { id: "v1", voucherCode: "PT-0012" },
    cancelling: false,
    onConfirm: () => undefined,
    onClose: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof GarageCashflowCancelModal>;

export const Default: Story = {};
