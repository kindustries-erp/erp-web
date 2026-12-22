import type { Meta } from "@storybook/react";
import React from "react";
import { V2Text } from "../v2-text";
import { V2CheckboxRow } from "./V2CheckboxRow";

const meta: Meta<typeof V2CheckboxRow> = {
  title: "Components/Atoms/V2CheckboxRow",
  component: V2CheckboxRow,
  tags: ["autodocs"],
};
export default meta;

const Demo = ({ label, disabled }: { label: string; disabled?: boolean }) => {
  const [checked, setChecked] = React.useState(false);
  return (
    <V2CheckboxRow
      checked={checked}
      disabled={disabled}
      onToggle={() => setChecked((v) => !v)}
    >
      <V2Text as="span" variant="body-sm">
        {label}
      </V2Text>
    </V2CheckboxRow>
  );
};

/** Tiếng Việt. */
export const Default = () => (
  <div className="w-56">
    <Demo label="Chưa thu" />
    <Demo label="Thu 1 phần" />
    <Demo label="Đã thu hết" disabled />
  </div>
);

/** English. */
export const English = () => (
  <div className="w-56">
    <Demo label="Unpaid" />
    <Demo label="Partially paid" />
    <Demo label="Fully paid" disabled />
  </div>
);
