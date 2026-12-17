import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../chartOfAccounts.locale";
import {
  emptyChartAccountForm,
  type ChartAccountFormValue,
} from "../../../domain/chartAccount";
import { ChartAccountFormSections } from "./ChartAccountFormSections";

function FormStory({
  initial,
  errorField = null,
}: {
  initial: ChartAccountFormValue;
  errorField?: string | null;
}) {
  const { t } = useV2Translation();
  const [form, setForm] = React.useState(initial);
  return (
    <div className="w-[36rem]">
      <ChartAccountFormSections
        form={form}
        parentOptions={[
          {
            id: "p",
            accountCode: "642",
            accountName: "Chi phí quản lý doanh nghiệp",
            accountType: "EXPENSE",
            parentId: null,
            isActive: true,
          },
        ]}
        errorField={errorField}
        errorMessage={t(
          "v2.chartOfAccounts.form.required",
          "Trường này là bắt buộc",
        )}
        t={t}
        setField={(key, value) => setForm((f) => ({ ...f, [key]: value }))}
      />
    </div>
  );
}

const meta: Meta<typeof FormStory> = {
  title: "Core/ChartOfAccounts/ChartAccountFormSections",
  component: FormStory,
};

export default meta;
type Story = StoryObj<typeof FormStory>;

export const Create: Story = { args: { initial: emptyChartAccountForm() } };

export const MissingRequired: Story = {
  args: { initial: emptyChartAccountForm(), errorField: "accountCode" },
};
