import type { Meta, StoryObj } from "@storybook/react";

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

const Panel = (props: Omit<NetoffPanelProps, "draft">) => {
  const draft = useNetoffDraft({
    sourceRemaining: props.source.remaining,
    resetKey: props.source.id,
    onAllocate: async () => true,
  });
  return <NetoffPanel {...props} draft={draft} />;
};

const meta: Meta<typeof Panel> = {
  title: "V2/Core/Netoff/NetoffPanel",
  component: Panel,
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
