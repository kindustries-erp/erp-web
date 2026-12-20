import type { Meta, StoryObj } from "@storybook/react";
import type { HomeLaneGroup } from "../../data/homeWorkflowView";
import { HomeEcosystemChart } from "./HomeEcosystemChart";

const LANES: HomeLaneGroup[] = [
  {
    id: "sec-sales",
    title: "Bán hàng",
    tone: "green",
    cards: [],
    unlockedCount: 4,
    totalCount: 4,
  },
  {
    id: "sec-purchasing",
    title: "Mua hàng",
    tone: "orange",
    cards: [],
    unlockedCount: 3,
    totalCount: 3,
  },
  {
    id: "sec-inventory",
    title: "Kho",
    tone: "teal",
    cards: [],
    unlockedCount: 4,
    totalCount: 4,
  },
  {
    id: "sec-accounting",
    title: "Kế toán",
    tone: "violet",
    cards: [],
    unlockedCount: 7,
    totalCount: 7,
  },
  {
    id: "sec-admin",
    title: "Quản trị",
    tone: "slate",
    cards: [],
    unlockedCount: 3,
    totalCount: 3,
  },
];

const meta: Meta<typeof HomeEcosystemChart> = {
  title: "Modules/Home/HomeEcosystemChart",
  component: HomeEcosystemChart,
  tags: ["autodocs"],
  args: {
    lanes: LANES,
    activeLaneId: null,
    onSelectLane: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof HomeEcosystemChart>;

export const Default: Story = {};

export const FlowHighlighted: Story = {
  args: {
    highlightedLaneIds: new Set([
      "sec-purchasing",
      "sec-inventory",
      "sec-accounting",
    ]),
  },
};
