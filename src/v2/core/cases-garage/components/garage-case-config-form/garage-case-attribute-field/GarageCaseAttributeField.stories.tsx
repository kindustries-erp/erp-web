import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseConfigForm.locale";
import type { GarageCaseAttributeDefOption } from "../../../cases";
import { attributeDefs } from "../../garage-case-side-panel/mocks/garageCaseSidePanel.fixture";
import { GarageCaseAttributeField } from "./GarageCaseAttributeField";

const defOf = (code: string): GarageCaseAttributeDefOption =>
  attributeDefs().find((def) => def.code === code)!;

interface DemoProps {
  code: string;
  /** Danh sách phụ thuộc cha chưa được chọn. */
  waitingForParent?: boolean;
  disabled?: boolean;
}

function Demo({ code, waitingForParent, disabled }: DemoProps) {
  const def = defOf(code);
  const [value, setValue] = React.useState("");
  return (
    <div className="w-80">
      <GarageCaseAttributeField
        def={def}
        name={def.name}
        value={value}
        options={waitingForParent ? null : def.options}
        disabled={disabled}
        onChange={setValue}
      />
    </div>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Core/CasesGarage/GarageCaseAttributeField",
  component: Demo,
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const Text: Story = { args: { code: "team" } };

export const Select: Story = { args: { code: "area" } };

export const SelectWaitingForParent: Story = {
  args: { code: "area", waitingForParent: true },
};

export const Checkbox: Story = { args: { code: "urgent" } };

export const DatePickerField: Story = { args: { code: "due" } };

export const Disabled: Story = { args: { code: "team", disabled: true } };
