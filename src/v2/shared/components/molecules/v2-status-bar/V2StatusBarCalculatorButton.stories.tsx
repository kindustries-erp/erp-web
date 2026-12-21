import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { TooltipProvider } from "@/v2/shared/ui";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import { FX570_RECORD_ID } from "@/v2/shared/utils/fx570Launcher";
import { V2StatusBarCalculatorButton } from "./V2StatusBarCalculatorButton";

interface ButtonStoryHarnessProps {
  mode: "idle" | "open" | "minimized" | "pinned";
}

const ButtonStoryHarness: React.FC<ButtonStoryHarnessProps> = ({ mode }) => {
  React.useLayoutEffect(() => {
    const store = useV2MiniViewStore.getState();
    store.resetMiniViews();
    if (mode === "idle") return;
    const id = store.openMiniView({
      docType: "calculator",
      recordId: FX570_RECORD_ID,
      title: "CASIO fx-570ES",
      isPinned: mode === "pinned",
    });
    if (mode === "minimized") {
      store.minimizeMiniView(id);
    }
  }, [mode]);

  return (
    <TooltipProvider>
      <div className="flex items-center gap-3 rounded-md border border-border bg-surface px-3 py-2 text-xs text-muted-fg">
        <span>Footer / Trạng thái ({mode}):</span>
        <V2StatusBarCalculatorButton />
      </div>
    </TooltipProvider>
  );
};

const meta: Meta<typeof ButtonStoryHarness> = {
  title: "Components/Molecules/V2StatusBarCalculatorButton",
  component: ButtonStoryHarness,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;

type Story = StoryObj<typeof ButtonStoryHarness>;

export const Idle: Story = { args: { mode: "idle" } };
export const Open: Story = { args: { mode: "open" } };
export const Minimized: Story = { args: { mode: "minimized" } };
export const Pinned: Story = { args: { mode: "pinned" } };
