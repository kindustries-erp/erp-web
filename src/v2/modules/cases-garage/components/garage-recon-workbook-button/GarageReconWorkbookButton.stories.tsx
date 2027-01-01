import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { reconciliationGarageWebLocale } from "../../reconciliationGarageWeb.locale";
import { GarageReconWorkbookButton } from "./GarageReconWorkbookButton";

const TEXT = reconciliationGarageWebLocale.vi.page as unknown as Record<
  string,
  string
>;

const meta: Meta<typeof GarageReconWorkbookButton> = {
  title: "Modules/CasesGarage/GarageReconWorkbookButton",
  component: GarageReconWorkbookButton,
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

export const Default: StoryObj<typeof GarageReconWorkbookButton> = {};
