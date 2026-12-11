import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseExport.locale";
import {
  GarageCaseExportPeriodExtras,
  type GarageCaseExportPeriodExtrasProps,
} from "./GarageCaseExportPeriodExtras";

function Demo({
  initial,
}: {
  initial: GarageCaseExportPeriodExtrasProps["value"];
}) {
  const [value, setValue] = React.useState(initial);
  return (
    <div className="w-80">
      <GarageCaseExportPeriodExtras
        value={value}
        onChange={setValue}
        classificationOptions={[
          { value: "repair", label: "Sửa chữa" },
          { value: "maintenance", label: "Bảo dưỡng" },
        ]}
      />
    </div>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Modules/CasesGarage/GarageCaseExportPeriodExtras",
  component: Demo,
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const Default: Story = {
  args: {
    initial: {
      dateType: "completion_date",
      classification: "",
      status: "completed",
    },
  },
};

export const FilteredByClassification: Story = {
  args: {
    initial: {
      dateType: "case_date",
      classification: "repair",
      status: "all",
    },
  },
};
