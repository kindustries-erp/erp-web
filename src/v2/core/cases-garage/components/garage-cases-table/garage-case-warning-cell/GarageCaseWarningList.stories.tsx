import type { Meta, StoryObj } from "@storybook/react";
import { GARAGE_CASE_WARNING_CODES } from "../../../cases";
import { GarageCaseWarningList } from "./GarageCaseWarningList";

const meta: Meta<typeof GarageCaseWarningList> = {
  title: "Core/CasesGarage/GarageCaseWarningList",
  component: GarageCaseWarningList,
};

export default meta;

type Story = StoryObj<typeof GarageCaseWarningList>;

export const AllCodes: Story = {
  args: { codes: [...GARAGE_CASE_WARNING_CODES] },
};
