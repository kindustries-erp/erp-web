import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { TooltipProvider } from "@/v2/shared/ui";
import { FX570_SLOTS } from "@/v2/shared/stores/useV2FloatingCalculatorStore";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import { openNewFx570Calculator } from "@/v2/shared/utils/fx570Launcher";
import { V2Fx570AddButton } from "./V2Fx570AddButton";

const Harness: React.FC<{ full: boolean }> = ({ full }) => {
  React.useLayoutEffect(() => {
    useV2MiniViewStore.getState().resetMiniViews();
    if (full) FX570_SLOTS.forEach(() => openNewFx570Calculator());
  }, [full]);
  return (
    <TooltipProvider>
      <V2Fx570AddButton />
    </TooltipProvider>
  );
};

const meta: Meta<typeof Harness> = {
  title: "Components/Organisms/V2Fx570AddButton",
  component: Harness,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;

type Story = StoryObj<typeof Harness>;

export const Available: Story = { args: { full: false } };
export const LimitReached: Story = { args: { full: true } };
