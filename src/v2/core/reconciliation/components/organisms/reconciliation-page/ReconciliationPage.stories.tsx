import type { Meta, StoryObj } from "@storybook/react";
import { ReconciliationPage } from "./ReconciliationPage";

const meta: Meta<typeof ReconciliationPage> = {
  title: "V2/Core/Reconciliation/ReconciliationPage",
  component: ReconciliationPage,
  args: {
    hasScope: false,
    homeUrl: "/",
    session: {
      query: { isPending: true, isError: false },
      refresh: { isPending: false },
      reload: { isPending: false },
    } as never,
    children: () => null,
  },
};
export default meta;
type Story = StoryObj<typeof ReconciliationPage>;

export const NoScope: Story = {};
export const Loading: Story = { args: { hasScope: true } };
