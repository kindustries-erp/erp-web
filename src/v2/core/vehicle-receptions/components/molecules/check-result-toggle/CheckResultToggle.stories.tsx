import type { Meta, StoryObj } from "@storybook/react";

import "../../../vehicle-receptions.locale";
import {
  CheckResult,
  CheckResultType,
} from "../../../domain/types/vehicleReception.types";
import { CheckResultToggle } from "./CheckResultToggle";

const meta: Meta<typeof CheckResultToggle> = {
  title: "Core/VehicleReceptions/CheckResultToggle",
  component: CheckResultToggle,
  tags: ["autodocs"],
  args: {
    label: "Máy lạnh",
    resultType: CheckResultType.OK_NG,
    value: CheckResult.NG,
  },
};

export default meta;
type Story = StoryObj<typeof CheckResultToggle>;

export const OkNg: Story = {};
export const YesNo: Story = {
  args: { resultType: CheckResultType.YES_NO, value: CheckResult.YES },
};
export const CheckMark: Story = {
  args: { resultType: CheckResultType.CHECK, value: null },
};
