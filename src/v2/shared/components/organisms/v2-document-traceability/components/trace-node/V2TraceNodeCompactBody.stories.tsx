import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import "../../traceability.locale";
import { getTraceabilityVisualMeta } from "../../utils/traceability.visual";
import type { TraceabilityNode } from "../../types/traceability.type";
import { V2TraceNodeCompactBody } from "./V2TraceNodeCompactBody";

const invoiceNode: TraceabilityNode = {
  id: "inv-1",
  docType: "INVOICE",
  docNo: "0002239",
  title: "HĐ đầu ra (C26TGA)",
  partnerName: "Tổng công ty Bảo hiểm Bảo Việt",
  date: "2026-11-27",
  amount: 9678000,
  status: "CONFIRMED",
  isCurrent: false,
  depth: 1,
  hasPermission: true,
  restricted: false,
  requiredResource: "invoices",
  metadata: {
    direction: "OUT",
    serialNo: "C26TGA",
    description: "Dịch vụ sửa chữa xe 51H-32322",
    preVatAmount: 8961111,
    vatRate: 8,
    vatAmount: 716889,
  },
};

const meta: Meta<typeof V2TraceNodeCompactBody> = {
  title: "Components/Organisms/V2TraceNodeCompactBody",
  component: V2TraceNodeCompactBody,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-[300px] rounded-xl border border-border bg-surface p-3 space-y-2">
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof V2TraceNodeCompactBody>;

export const InvoiceCompact: Story = {
  args: {
    node: invoiceNode,
    meta: getTraceabilityVisualMeta(invoiceNode),
    t: (k) => k,
  },
};
