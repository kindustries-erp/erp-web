import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import type { GarageExportKind } from "./GarageExportDrawer.hook";
import { GarageExportKindField } from "./GarageExportKindField";

const meta: Meta<typeof GarageExportKindField> = {
  title: "Modules/CasesGarage/GarageExportKindField",
  component: GarageExportKindField,
};

export default meta;
type Story = StoryObj<typeof GarageExportKindField>;

function Demo() {
  const [kind, setKind] = React.useState<GarageExportKind>("profit");
  return (
    <div className="w-[300px]">
      <GarageExportKindField value={kind} onChange={setKind} />
    </div>
  );
}

export const Default: Story = { render: () => <Demo /> };
