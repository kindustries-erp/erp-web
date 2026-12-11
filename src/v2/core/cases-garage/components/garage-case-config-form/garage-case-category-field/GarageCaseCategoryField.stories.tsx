import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import type { GarageCaseCategoryOption } from "../../../cases";
import "../garageCaseConfigForm.locale";
import { GarageCaseCategoryField } from "./GarageCaseCategoryField";

const category = (
  id: string,
  name: string,
  nameEn: string,
): GarageCaseCategoryOption => ({
  id,
  code: id.toUpperCase(),
  name,
  nameEn,
  description: null,
  semanticKey: null,
  isActive: true,
});

const categories = [
  category("retail", "Khách lẻ", "Retail"),
  category("insurance", "Bảo hiểm", "Insurance"),
  category("oj", "Xe OJ", "OJ vehicles"),
];

function Demo({ accountKey }: { accountKey: string }) {
  const [value, setValue] = React.useState<string | null>(null);
  return (
    <div className="w-80">
      <GarageCaseCategoryField
        record={{ accountKey, classification: null }}
        categories={categories}
        value={value}
        onChange={setValue}
      />
    </div>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Core/CasesGarage/GarageCaseCategoryField",
  component: Demo,
};

export default meta;
type Story = StoryObj<typeof Demo>;

export const Default: Story = { args: { accountKey: "" } };

export const OjLocked: Story = { args: { accountKey: "OJ" } };
