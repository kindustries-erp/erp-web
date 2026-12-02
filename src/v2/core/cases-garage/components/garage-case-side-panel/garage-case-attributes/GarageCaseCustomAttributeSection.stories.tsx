import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseSidePanel.locale";
import { attributeDefs } from "../mocks/garageCaseSidePanel.fixture";
import { GarageCaseCustomAttributeSection } from "./GarageCaseCustomAttributeSection";

const meta: Meta<typeof GarageCaseCustomAttributeSection> = {
  title: "Core/CasesGarage/GarageCaseCustomAttributeSection",
  component: GarageCaseCustomAttributeSection,
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof GarageCaseCustomAttributeSection>;

export const Filled: Story = {
  args: {
    defs: attributeDefs(),
    values: { area: "south", team: "Tổ 1", urgent: "true", due: "2026-11-30" },
  },
};

export const NoValues: Story = {
  args: { defs: attributeDefs(), values: {} },
};
