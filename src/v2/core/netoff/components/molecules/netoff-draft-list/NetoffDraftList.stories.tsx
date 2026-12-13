import type { Meta, StoryObj } from "@storybook/react";

import { summarizeNetoffDraft } from "../../../domain/rules/netoffDraft.rule";
import { NetoffDraftList } from "./NetoffDraftList";

const lines = [
  {
    targetId: "i1",
    code: "C26T-12",
    partnerName: null,
    remaining: 1500000,
    amount: 1500000,
  },
];

const meta: Meta<typeof NetoffDraftList> = {
  title: "V2/Core/Netoff/NetoffDraftList",
  component: NetoffDraftList,
  args: {
    lines,
    summary: summarizeNetoffDraft(lines, 2000000),
    onAmountChange: () => {},
    onRemove: () => {},
    onSubmit: () => {},
  },
};
export default meta;

type Story = StoryObj<typeof NetoffDraftList>;

export const Valid: Story = {};
export const OverSource: Story = {
  args: { summary: summarizeNetoffDraft(lines, 1000000) },
};
