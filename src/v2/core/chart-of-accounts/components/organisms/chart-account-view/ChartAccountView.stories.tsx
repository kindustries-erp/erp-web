import type { Meta, StoryObj } from "@storybook/react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../chartOfAccounts.locale";
import { emptyChartAccountForm } from "../../../domain/chartAccount";
import { ChartAccountView } from "./ChartAccountView";

function ViewStory({ parentLabel }: { parentLabel: string }) {
  const { t } = useV2Translation();
  return (
    <div className="w-[36rem]">
      <ChartAccountView
        form={{
          ...emptyChartAccountForm(),
          accountCode: "6421",
          accountName: "Chi phí nhân viên quản lý",
          accountType: "EXPENSE",
        }}
        parentLabel={parentLabel}
        t={t}
      />
    </div>
  );
}

const meta: Meta<typeof ViewStory> = {
  title: "Core/ChartOfAccounts/ChartAccountView",
  component: ViewStory,
};

export default meta;
type Story = StoryObj<typeof ViewStory>;

export const WithParent: Story = {
  args: { parentLabel: "642 — Chi phí quản lý doanh nghiệp" },
};

export const Root: Story = { args: { parentLabel: "" } };
