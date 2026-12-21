import type { Meta, StoryObj } from "@storybook/react";
import { InvoiceSyncDrawer } from "./InvoiceSyncDrawer";
import { useInvoiceSyncPeriod } from "./InvoiceSyncDrawer.period.hook";
import type { InvoiceSyncDrawerProps } from "./InvoiceSyncDrawer.type";

function SyncStoryWrapper(props: Omit<InvoiceSyncDrawerProps, "period">) {
  const period = useInvoiceSyncPeriod();
  return <InvoiceSyncDrawer {...props} period={period} />;
}

const meta: Meta<typeof SyncStoryWrapper> = {
  title: "Core/Invoices/InvoiceSyncDrawer",
  component: SyncStoryWrapper,
  parameters: { layout: "fullscreen" },
  args: {
    open: true,
    onClose: () => undefined,
    confirmOnClose: false,
    direction: "IN",
    onDirectionChange: () => undefined,
    method: "GDT",
    onMethodChange: () => undefined,
    canEditInvoice: true,
    noCredential: false,
    syncing: false,
    onOpenLogin: () => undefined,
    onSync: () => undefined,
    progress: {
      status: "idle",
      progress: 0,
      logs: [],
    },
    actions: [{ label: "Đóng", onClick: () => undefined }],
  },
};

export default meta;
type Story = StoryObj<typeof SyncStoryWrapper>;

export const GdtIdle: Story = {};

export const MissingCredential: Story = {
  args: { noCredential: true },
};

export const XmlMode: Story = {
  args: { method: "XML" },
};

export const RunningInBackground: Story = {
  args: {
    syncing: true,
    runNotice: "Lượt đang chạy từ 14:05 · Tự động (cron)",
    progress: { status: "running", progress: 40, logs: [] },
  },
};
