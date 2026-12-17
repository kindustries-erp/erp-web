import type { Meta, StoryObj } from "@storybook/react";
import { GarageCaseDrawerSkeleton } from "./GarageCaseDrawerSkeleton";

const meta: Meta<typeof GarageCaseDrawerSkeleton> = {
  title: "Core/CasesGarage/GarageCaseDrawerSkeleton",
  component: GarageCaseDrawerSkeleton,
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof GarageCaseDrawerSkeleton>;

export const MainColumn: Story = {
  args: { rows: 4, testId: "story-drawer-main-skeleton" },
};

export const SidePanel: Story = {
  args: { rows: 2, testId: "story-drawer-side-skeleton" },
};
