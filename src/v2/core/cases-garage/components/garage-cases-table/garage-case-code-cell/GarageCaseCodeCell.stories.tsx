import type { Meta, StoryObj } from "@storybook/react";
import { caseItem } from "../mocks/garageCaseColumns.fixture";
import { GarageCaseCodeCell } from "./GarageCaseCodeCell";

const meta: Meta<typeof GarageCaseCodeCell> = {
  title: "Core/CasesGarage/GarageCaseCodeCell",
  component: GarageCaseCodeCell,
};

export default meta;

type Story = StoryObj<typeof GarageCaseCodeCell>;

const open = () => undefined;

export const Completed: Story = {
  args: { item: caseItem(), onOpenDetail: open },
};
export const Quoted: Story = {
  args: { item: caseItem({ status: "QUOTED" }), onOpenDetail: open },
};
