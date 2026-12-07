import type { Meta, StoryObj } from "@storybook/react";
import { debtsGarageKeys } from "../../../api/queries/debtsGarageKeys";
import { debtsAnalyticsFixture } from "../../../test/debtsGarage.fixtures";
import { withSeededQueries } from "../../../test/debtsGarage.story";
import { useGarageDebtsListPage } from "../GarageDebtsListPage.hook";
import { DebtsOverviewSection } from "./DebtsOverviewSection";

function Demo() {
  const state = useGarageDebtsListPage();
  return <DebtsOverviewSection state={state} />;
}

const meta: Meta<typeof DebtsOverviewSection> = {
  title: "Modules/DebtsGarage/DebtsOverviewSection",
  component: DebtsOverviewSection,
  decorators: [
    withSeededQueries((client) =>
      client.setQueryData(
        debtsGarageKeys.analytics("vehicle"),
        debtsAnalyticsFixture,
      ),
    ),
  ],
  render: () => <Demo />,
};

export default meta;
type Story = StoryObj<typeof DebtsOverviewSection>;

export const Default: Story = {};

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
