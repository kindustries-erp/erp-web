import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { ReactFlowProvider } from "@xyflow/react";
import { TraceabilityLayoutDirection } from "../../types/traceability.type";
import { V2TraceCanvasControls } from "./V2TraceCanvasControls";
import "../../traceability.locale";

const meta: Meta<typeof V2TraceCanvasControls> = {
  title: "Components/Organisms/V2TraceCanvasControls",
  component: V2TraceCanvasControls,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <ReactFlowProvider>
        <div className="relative h-56 w-72 rounded-xl border border-border bg-background p-4">
          <Story />
        </div>
      </ReactFlowProvider>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof V2TraceCanvasControls>;

export const Horizontal: Story = {
  args: {
    direction: TraceabilityLayoutDirection.HORIZONTAL,
    minZoom: 0.1,
    maxZoom: 1.5,
    onToggleDirection: () => undefined,
  },
};

export const Vertical: Story = {
  args: {
    direction: TraceabilityLayoutDirection.VERTICAL,
    minZoom: 0.1,
    maxZoom: 1.5,
    onToggleDirection: () => undefined,
  },
};
