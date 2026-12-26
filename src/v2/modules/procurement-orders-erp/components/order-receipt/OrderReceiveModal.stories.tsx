import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "../../procurementOrdersErp.locale";
import { OrderReceiveModal } from "./OrderReceiveModal";

const meta: Meta<typeof OrderReceiveModal> = {
  title: "V2/Modules/ProcurementOrdersErp/OrderReceiveModal",
  component: OrderReceiveModal,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof OrderReceiveModal>;

export const Default: Story = {
  args: {
    open: true,
    lines: [{ id: "l1", name: "Máy nén khí", isAsset: true, remaining: 2 }],
    lockedStatus: null,
    onCancel: () => undefined,
    onConfirm: () => undefined,
  },
};

/** Đơn đã chốt không có hóa đơn. */
export const Locked: Story = {
  args: { ...Default.args, lockedStatus: "NONE" },
};
