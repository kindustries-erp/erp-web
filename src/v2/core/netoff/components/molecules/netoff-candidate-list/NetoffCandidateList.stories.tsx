import type { Meta, StoryObj } from "@storybook/react";

import { NetoffCandidateList } from "./NetoffCandidateList";

const meta: Meta<typeof NetoffCandidateList> = {
  title: "V2/Core/Netoff/NetoffCandidateList",
  component: NetoffCandidateList,
  args: {
    selectedIds: [],
    search: "",
    onSearchChange: () => {},
    onAdd: () => {},
    candidates: [
      {
        targetId: "i1",
        code: "C26T-12",
        issueDate: "2026-11-01",
        partnerName: "Công ty A",
        remaining: 1500000,
        reasons: ["AMOUNT_EXACT", "PARTNER"],
      },
    ],
  },
};
export default meta;

type Story = StoryObj<typeof NetoffCandidateList>;

export const Suggestions: Story = {};
export const Loading: Story = { args: { loading: true } };
export const Empty: Story = { args: { candidates: [] } };
