import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import type { StockWarehousePurpose } from "../../../domain/stockWarehouse";
import { StockWarehousePurposeField } from "./StockWarehousePurposeField";

const meta: Meta<typeof StockWarehousePurposeField> = {
  title: "V2/Core/InventoryMovements/StockWarehousePurposeField",
  component: StockWarehousePurposeField,
};
export default meta;

type Story = StoryObj<typeof StockWarehousePurposeField>;

function Demo() {
  const [value, setValue] = React.useState<StockWarehousePurpose>("WORKSHOP");
  return (
    <StockWarehousePurposeField
      label="Mục đích"
      value={value}
      onChange={setValue}
    />
  );
}
export const ChonMucDich: Story = { render: () => <Demo /> };
