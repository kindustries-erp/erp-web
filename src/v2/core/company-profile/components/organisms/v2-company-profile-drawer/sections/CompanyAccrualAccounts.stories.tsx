import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import "../../../../companyProfile.locale";
import { CompanyAccrualAccounts } from "./CompanyAccrualAccounts";

const OPTIONS = [
  { value: "a335", label: "335 — Chi phí phải trả" },
  { value: "a3387", label: "3387 — Doanh thu chưa thực hiện" },
  { value: "a3388", label: "3388 — Phải trả, phải nộp khác" },
];

function SectionStory({ editing }: { editing: boolean }) {
  const [form, setForm] = React.useState({
    purchaseAccrualAccountId: "a335",
    saleAccrualAccountId: "",
  });
  return (
    <CompanyAccrualAccounts
      form={form}
      errors={{}}
      editing={editing}
      options={OPTIONS}
      onChange={(key, value) => setForm((prev) => ({ ...prev, [key]: value }))}
    />
  );
}

const meta: Meta<typeof SectionStory> = {
  title: "V2/Core/CompanyProfile/CompanyAccrualAccounts",
  component: SectionStory,
};
export default meta;

type Story = StoryObj<typeof SectionStory>;

export const Editing: Story = { args: { editing: true } };

export const Viewing: Story = { args: { editing: false } };
