import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { TooltipProvider } from "@/v2/shared/ui";
import { useV2FloatingCalculatorStore } from "@/v2/shared/stores/useV2FloatingCalculatorStore";
import { V2Fx570CalculatorPanel } from "./V2Fx570CalculatorPanel";

interface CalculatorStoryHarnessProps {
  historyOpen?: boolean;
  withTarget?: boolean;
  shiftActive?: boolean;
}

const CalculatorStoryHarness: React.FC<CalculatorStoryHarnessProps> = ({
  historyOpen = false,
  withTarget = false,
  shiftActive = false,
}) => {
  React.useLayoutEffect(() => {
    const store = useV2FloatingCalculatorStore.getState();
    store.resetStore();
    store.setExpression("1500000 * 1.1", undefined, "vi");
    store.evaluateCurrent("vi");
    store.setExpression("Ans + 250000", undefined, "vi");
    store.evaluateCurrent("vi");
    store.setHistoryOpen(historyOpen);
    store.setShiftActive(shiftActive);
    store.setActiveTarget(
      withTarget
        ? {
            id: "story-target",
            label: "Số tiền / Amount",
            onInsert: () => undefined,
          }
        : null,
    );
  }, [historyOpen, withTarget, shiftActive]);

  return (
    <TooltipProvider>
      <div
        className="rounded-xl border border-border bg-card p-3 flex flex-col"
        style={{ width: historyOpen ? 640 : 340, height: 470 }}
      >
        <V2Fx570CalculatorPanel />
      </div>
    </TooltipProvider>
  );
};

const meta: Meta<typeof CalculatorStoryHarness> = {
  title: "Components/Organisms/V2Fx570CalculatorPanel",
  component: CalculatorStoryHarness,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;

type Story = StoryObj<typeof CalculatorStoryHarness>;

export const Compact: Story = {
  args: { historyOpen: false, withTarget: false },
};

export const WithRightHistoryWing: Story = {
  args: { historyOpen: true, withTarget: false },
};

export const LinkedToTargetField: Story = {
  args: { historyOpen: true, withTarget: true },
};

export const ShiftActive: Story = {
  args: { historyOpen: false, shiftActive: true },
};
