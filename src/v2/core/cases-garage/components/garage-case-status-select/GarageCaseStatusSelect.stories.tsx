import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import type { GarageCaseOrigin } from "../../cases";
import type { GarageCaseStatus } from "../../kanban/garageCaseKanban.type";
import { GarageCaseStatusSelect } from "./GarageCaseStatusSelect";

function Demo({
  initial,
  origin,
  saving,
}: {
  initial: GarageCaseStatus;
  origin: GarageCaseOrigin;
  saving?: boolean;
}) {
  const [status, setStatus] = React.useState(initial);
  return (
    <GarageCaseStatusSelect
      status={status}
      origin={origin}
      onChange={setStatus}
      saving={saving}
    />
  );
}

const meta: Meta<typeof Demo> = {
  title: "Core/CasesGarage/GarageCaseStatusSelect",
  component: Demo,
};

export default meta;
type Story = StoryObj<typeof Demo>;

export const NativeIntake: Story = {
  args: { initial: "INTAKE", origin: "NATIVE" },
};

export const NativeInProgress: Story = {
  args: { initial: "IN_PROGRESS", origin: "NATIVE" },
};

export const KgaraFree: Story = {
  args: { initial: "COMPLETED", origin: "KGARA_SYNC" },
};

export const Saving: Story = {
  args: { initial: "QUOTED", origin: "NATIVE", saving: true },
};
