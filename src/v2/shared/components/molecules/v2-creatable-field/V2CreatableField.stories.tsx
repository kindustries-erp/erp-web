import type { Meta } from "@storybook/react";
import * as React from "react";

import { V2Combobox } from "../v2-combobox";
import { V2CreatableField } from "./V2CreatableField";

const meta: Meta<typeof V2CreatableField> = {
  title: "Components/Molecules/V2CreatableField",
  component: V2CreatableField,
  tags: ["autodocs"],
};
export default meta;

const options = [
  { value: "bv", label: "Bảo Việt", description: "KHG-0061" },
  { value: "pvi", label: "PVI", description: "KHG-0062" },
];

export const Default = () => {
  const [value, setValue] = React.useState<string | null>(null);
  return (
    <div className="w-96">
      <V2CreatableField
        createLabel="Thêm bên bảo hiểm"
        onCreate={() => setValue("pvi")}
      >
        <V2Combobox
          aria-label="Bên bảo hiểm"
          options={options}
          value={value}
          onValueChange={setValue}
          placeholder="Chọn bên bảo hiểm"
        />
      </V2CreatableField>
    </div>
  );
};

export const KhongCoQuyenTao = () => (
  <div className="w-96">
    <V2CreatableField createLabel="Thêm bên bảo hiểm">
      <V2Combobox
        aria-label="Bên bảo hiểm"
        options={options}
        value={null}
        onValueChange={() => {}}
        placeholder="Chọn bên bảo hiểm"
      />
    </V2CreatableField>
  </div>
);
