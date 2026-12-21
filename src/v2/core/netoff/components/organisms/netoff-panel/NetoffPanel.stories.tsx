import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { V2Button } from "@/v2/shared/components";

import { NetoffPanel } from "./NetoffPanel";
import { useNetoffDraft } from "./NetoffPanel.hook";
import type { NetoffPanelProps } from "./NetoffPanel.type";

const source = {
  id: "v1",
  code: "BNK-1",
  direction: "IN" as const,
  amount: 5000000,
  used: 0,
  remaining: 5000000,
  blockedReason: null,
  journalPosted: false,
};

const client = new QueryClient();

const balance = (
  type: string,
  code: string,
  total: number,
  adding: number,
) => ({
  ref: { type, id: code, code },
  total,
  used: 0,
  adding,
  remaining: total - adding,
});

const Panel = (props: Omit<NetoffPanelProps, "draft">) => {
  const draft = useNetoffDraft({
    sourceRemaining: props.source.remaining,
    resetKey: props.source.id,
    onPreview: async (lines) => {
      const amount = lines.reduce((sum, line) => sum + line.amount, 0);
      return {
        operation: "netoff.apply",
        dryRun: true,
        replayed: false,
        data: null,
        balances: [
          balance("CASHFLOW", "BNK-1", 5000000, amount),
          balance("INVOICE", "C26T-12", 1500000, amount),
        ],
        issues: [],
      };
    },
    onAllocate: async () => true,
  });
  return (
    <div className="flex flex-col gap-3">
      <NetoffPanel {...props} draft={draft} />
      <V2Button
        disabled={!draft.summary.valid}
        onClick={() => draft.setConfirming(true)}
      >
        Cấn trừ
      </V2Button>
    </div>
  );
};

const meta: Meta<typeof Panel> = {
  title: "V2/Core/Netoff/NetoffPanel",
  component: Panel,
  decorators: [
    (Story) => (
      <QueryClientProvider client={client}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    source,
    items: [],
    candidates: [
      {
        targetId: "i1",
        code: "C26T-12",
        issueDate: "2026-11-01",
        partnerName: "Công ty A",
        remaining: 1500000,
        reasons: ["PARTNER"],
      },
    ],
    search: "",
    canUpdate: true,
    onSearchChange: () => {},
    onReverse: () => {},
    onChangeAmount: async () => true,
  },
};
export default meta;

type Story = StoryObj<typeof Panel>;

export const Open: Story = {};
export const ReadOnly: Story = { args: { canUpdate: false } };
export const Blocked: Story = {
  args: { source: { ...source, blockedReason: "Dòng tiền đã hủy" } },
};
export const FromInvoice: Story = { args: { perspective: "target" } };
