import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import type { CareParamRow } from "../../../domain/customerCareRules";
import { CareParamMapEditor } from "./CareParamMapEditor";

const meta: Meta<typeof CareParamMapEditor> = {
  title: "Core/CustomerCareGarage/CareParamMapEditor",
  component: CareParamMapEditor,
  tags: ["autodocs"],
};
export default meta;
type Story = StoryObj<typeof CareParamMapEditor>;

const Controlled = ({
  initial,
  disabled,
}: {
  initial: CareParamRow[];
  disabled?: boolean;
}) => {
  const [rows, setRows] = React.useState(initial);
  return (
    <div className="w-[560px]">
      <CareParamMapEditor value={rows} onChange={setRows} disabled={disabled} />
    </div>
  );
};

const ROWS: CareParamRow[] = [
  { param: "customer_name", source: "customerName" },
  { param: "plate", source: "licensePlate" },
];

/** Sửa ánh xạ tham số. */
export const Editable: Story = { render: () => <Controlled initial={ROWS} /> };

/** Chưa có tham số. */
export const Empty: Story = { render: () => <Controlled initial={[]} /> };

/** Chỉ xem (không có quyền sửa). */
export const Disabled: Story = {
  render: () => <Controlled initial={ROWS} disabled />,
};
