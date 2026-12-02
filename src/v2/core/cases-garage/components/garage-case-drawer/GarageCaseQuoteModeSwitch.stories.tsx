import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import "../../garageCases.locale";
import { GarageCaseQuoteMode } from "./GarageCaseDrawer.type";
import { GarageCaseQuoteModeSwitch } from "./GarageCaseQuoteModeSwitch";

function Demo({ initial }: { initial: GarageCaseQuoteMode }) {
  const [mode, setMode] = React.useState(initial);
  return <GarageCaseQuoteModeSwitch value={mode} onChange={setMode} />;
}

const meta: Meta<typeof Demo> = {
  title: "Core/CasesGarage/GarageCaseQuoteModeSwitch",
  component: Demo,
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const Entry: Story = { args: { initial: GarageCaseQuoteMode.ENTRY } };

export const Document: Story = {
  args: { initial: GarageCaseQuoteMode.DOCUMENT },
};
