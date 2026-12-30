import type { Meta, StoryObj } from "@storybook/react";
import { debtsGarageKeys } from "../../../api/queries/debtsGarageKeys";
import { debtsAnalyticsFixture } from "../../../test/debtsGarage.fixtures";
import { withSeededQueries } from "../../../test/debtsGarage.story";
import { DebtsOverviewTab } from "./DebtsOverviewTab";

const meta: Meta<typeof DebtsOverviewTab> = {
  title: "Modules/DebtsGarage/DebtsOverviewTab",
  component: DebtsOverviewTab,
  decorators: [
    withSeededQueries((client) =>
      client.setQueryData(
        debtsGarageKeys.analytics("vehicle"),
        debtsAnalyticsFixture,
      ),
    ),
  ],
  args: {
    groupBy: "vehicle",
    onOpenHorizon: () => undefined,
    onOpenExcess: () => undefined,
    onOpenMonth: () => undefined,
    onOpenGroup: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof DebtsOverviewTab>;

export const Default: Story = {};

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
