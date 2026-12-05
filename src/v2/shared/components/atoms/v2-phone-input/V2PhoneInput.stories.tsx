import type { Meta } from "@storybook/react";
import React from "react";

import { V2PhoneInput } from "./V2PhoneInput";

const meta: Meta<typeof V2PhoneInput> = {
  title: "Components/Atoms/V2PhoneInput",
  component: V2PhoneInput,
  tags: ["autodocs"],
};
export default meta;

export const Default = () => {
  const [value, setValue] = React.useState("");
  return (
    <V2PhoneInput value={value} onChange={setValue} placeholder="912 345 678" />
  );
};

export const WithError = () => (
  <V2PhoneInput value="9123" onChange={() => undefined} error="Cần đủ 9 số" />
);
