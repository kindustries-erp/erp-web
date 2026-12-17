import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseSidePanel.locale";
import { GARAGE_CASE_WARNING_CODES } from "../../../cases";
import { GarageCaseWarningsSection } from "./GarageCaseWarningsSection";

const meta: Meta<typeof GarageCaseWarningsSection> = {
  title: "Core/CasesGarage/GarageCaseWarningsSection",
  component: GarageCaseWarningsSection,
};

export default meta;

type Story = StoryObj<typeof GarageCaseWarningsSection>;

export const AllCodes: Story = {
  args: { codes: [...GARAGE_CASE_WARNING_CODES] },
};
