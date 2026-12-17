import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import "../../garage-case-side-panel/garageCaseSidePanel.locale";
import "../garageCaseConfigForm.locale";
import type { GarageCaseCustomAttributes } from "../../../cases";
import { attributeDefs } from "../../garage-case-side-panel/mocks/garageCaseSidePanel.fixture";
import { GarageCaseAttributeInputs } from "./GarageCaseAttributeInputs";

interface DemoProps {
  initial: GarageCaseCustomAttributes;
  disabled?: boolean;
}

function Demo({ initial, disabled }: DemoProps) {
  const [values, setValues] = React.useState(initial);
  return (
    <div className="w-96">
      <GarageCaseAttributeInputs
        defs={attributeDefs()}
        values={values}
        disabled={disabled}
        onChange={setValues}
      />
    </div>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Core/CasesGarage/GarageCaseAttributeInputs",
  component: Demo,
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const Empty: Story = { args: { initial: {} } };

export const Filled: Story = {
  args: { initial: { area: "south", team: "Tổ 1", retired: "Giá trị cũ" } },
};

export const Disabled: Story = {
  args: { initial: { area: "south" }, disabled: true },
};
