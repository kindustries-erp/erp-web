import type { Meta, StoryObj } from "@storybook/react";
import { CATEGORIES, caseItem } from "../mocks/garageCaseColumns.fixture";
import { GarageCaseClassificationCell } from "./GarageCaseClassificationCell";

const meta: Meta<typeof GarageCaseClassificationCell> = {
  title: "Core/CasesGarage/GarageCaseClassificationCell",
  component: GarageCaseClassificationCell,
};

export default meta;

type Story = StoryObj<typeof GarageCaseClassificationCell>;

const base = {
  item: caseItem(),
  categories: CATEGORIES,
  locale: "vi",
  canUpdate: true,
  onChange: () => undefined,
  onOpenDetail: () => undefined,
};

export const Editable: Story = { args: base };
export const Unclassified: Story = {
  args: {
    ...base,
    item: caseItem({ categoryId: null, classification: null }),
  },
};
export const LockedOjAccount: Story = {
  args: { ...base, item: caseItem({ accountKey: "OJ", categoryId: "c2" }) },
};
