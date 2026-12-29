import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseSettlement.locale";
import {
  caseSettlement,
  unnettedLine,
} from "../mocks/garageCaseSettlement.fixture";
import { GarageSettlementList } from "./GarageSettlementList";

const meta: Meta<typeof GarageSettlementList> = {
  title: "Core/CasesGarage/GarageSettlementList",
  component: GarageSettlementList,
  args: {
    data: caseSettlement(),
    onAction: () => undefined,
    onRelease: () => undefined,
    openDocument: () => undefined,
  },
};

export default meta;

type Story = StoryObj<typeof GarageSettlementList>;

export const Default: Story = {};
export const NotNetted: Story = {
  args: { data: caseSettlement({ lines: [unnettedLine()] }) },
};
export const Empty: Story = { args: { data: caseSettlement({ lines: [] }) } };
