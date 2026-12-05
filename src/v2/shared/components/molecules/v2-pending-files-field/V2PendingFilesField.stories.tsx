import type { Meta, StoryObj } from "@storybook/react";
import React, { useState } from "react";
import { V2PendingFilesField } from "./V2PendingFilesField";

const meta: Meta<typeof V2PendingFilesField> = {
  title: "Components/Molecules/V2PendingFilesField",
  component: V2PendingFilesField,
  tags: ["autodocs"],
};
export default meta;

type Story = StoryObj<typeof V2PendingFilesField>;

function Demo({ max, initial }: { max?: number; initial: string[] }) {
  const [files, setFiles] = useState(
    initial.map(
      (name) => new File(["demo"], name, { type: "application/pdf" }),
    ),
  );
  return (
    <div className="w-[420px]">
      <V2PendingFilesField
        files={files}
        maxFiles={max}
        onAdd={(next) => setFiles((prev) => [...prev, ...next])}
        onRemove={(idx) => setFiles((prev) => prev.filter((_, i) => i !== idx))}
      />
    </div>
  );
}

export const Unlimited: Story = { render: () => <Demo initial={[]} /> };

export const MaxThree: Story = {
  render: () => <Demo max={3} initial={["hoa-don.pdf"]} />,
};

export const Full: Story = {
  render: () => <Demo max={3} initial={["a.pdf", "b.jpg", "c.png"]} />,
};
