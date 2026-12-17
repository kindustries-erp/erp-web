import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import "../../traceability.locale";
import { V2TraceNodeActions } from "./V2TraceNodeActions";

const meta: Meta<typeof V2TraceNodeActions> = {
  title: "Components/Organisms/V2TraceNodeActions",
  component: V2TraceNodeActions,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="inline-flex rounded-lg border border-border bg-surface p-2">
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof V2TraceNodeActions>;

export const CurrentViewing: Story = {
  args: {
    isCurrent: true,
    restricted: false,
    requiredResource: "garage",
    canUnlink: false,
    canOpen: true,
    isManual: false,
    onUnlink: () => undefined,
    onOpen: () => undefined,
    t: (k) => k,
  },
};

export const EditableUnlink: Story = {
  args: {
    ...CurrentViewing.args,
    isCurrent: false,
    canUnlink: true,
  },
};

export const Restricted: Story = {
  args: {
    ...CurrentViewing.args,
    isCurrent: false,
    restricted: true,
    canOpen: false,
  },
};
