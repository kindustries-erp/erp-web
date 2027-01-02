import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { reconciliationVi } from "../../../locales/reconciliation.vi";
import { ReconciliationWorkbookButton } from "./ReconciliationWorkbookButton";

const TEXT = reconciliationVi.page as unknown as Record<string, string>;

const meta: Meta<typeof ReconciliationWorkbookButton> = {
  title: "V2/Core/Reconciliation/ReconciliationWorkbookButton",
  component: ReconciliationWorkbookButton,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    title: "Đối soát garage 01/12/2026 - 31/12/2026",
    activeKey: "work",
    getSheets: () => [],
    k: (key) => TEXT[key.replace("page.", "")] ?? key,
  },
};
export default meta;

export const Default: StoryObj<typeof ReconciliationWorkbookButton> = {};
