import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { InvoiceLinkedPane } from "./InvoiceLinkedPane";
import type { InvoiceLinkedView } from "./invoiceDrawerTabs.rule";

const meta: Meta<typeof InvoiceLinkedPane> = {
  title: "Core/Invoices/InvoiceLinkedPane",
  component: InvoiceLinkedPane,
  args: {
    view: "diagram",
    diagram: <p>Sơ đồ chứng từ</p>,
    netoffTab: {
      content: <p>Cấn trừ công nợ</p>,
      count: 2,
      links: <p>Liên kết tra cứu</p>,
      linksCount: 1,
    },
  },
  render: function Render(args) {
    const [view, setView] = React.useState<InvoiceLinkedView>(args.view);
    return <InvoiceLinkedPane {...args} view={view} onViewChange={setView} />;
  },
};
export default meta;
type Story = StoryObj<typeof InvoiceLinkedPane>;

export const Diagram: Story = {};
/** Phiếu cấn đang nhập dở: phần Cấn trừ có chấm báo. */
export const PendingDraft: Story = {
  args: { netoffTab: { content: <p>Cấn trừ công nợ</p>, dirty: true } },
};
export const DiagramOnly: Story = { args: { netoffTab: undefined } };
