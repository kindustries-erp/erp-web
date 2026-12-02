import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GARAGE_CASE_HEADER_FIELDS } from "../garageCaseEntryHeader.helper";
import "../garageCaseEntry.locale";
import { GarageCaseEntryHeaderInput } from "./GarageCaseEntryHeaderInput";

const VALUES: Record<string, string> = {
  licensePlate: "51K-123.45",
  manufactureYear: "2019",
  receivedAt: "2026-12-01T01:44:00.000Z",
  diagnosis: "Kèn yếu",
};

function Demo({
  fieldKey,
  error,
  disabled,
}: {
  fieldKey: string;
  error: boolean;
  disabled: boolean;
}) {
  const { t } = useV2Translation();
  const field = GARAGE_CASE_HEADER_FIELDS.find((f) => f.key === fieldKey)!;
  const [value, setValue] = React.useState(VALUES[fieldKey] ?? "");
  return (
    <div className="max-w-sm">
      <GarageCaseEntryHeaderInput
        field={field}
        label={t(`v2.garageCaseEntry.fields.${fieldKey}`, fieldKey)}
        value={value}
        error={error}
        disabled={disabled}
        onChange={setValue}
      />
    </div>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Core/CasesGarage/GarageCaseEntryHeaderInput",
  component: Demo,
  args: { error: false, disabled: false },
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const Text: Story = { args: { fieldKey: "licensePlate" } };

export const Year: Story = { args: { fieldKey: "manufactureYear" } };

export const DateTime: Story = { args: { fieldKey: "receivedAt" } };

export const LongText: Story = { args: { fieldKey: "diagnosis" } };

export const Invalid: Story = {
  args: { fieldKey: "licensePlate", error: true },
};

export const Locked: Story = {
  args: { fieldKey: "licensePlate", disabled: true },
};
