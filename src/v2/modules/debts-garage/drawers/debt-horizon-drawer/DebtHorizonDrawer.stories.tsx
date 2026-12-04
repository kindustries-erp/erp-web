import type { Meta, StoryObj } from "@storybook/react";
import { debtsGarageKeys } from "../../api/queries/debtsGarageKeys";
import {
  storyHorizonResult,
  withSeededQueries,
} from "../../test/debtsGarage.story";
import { DebtHorizonDrawer } from "./DebtHorizonDrawer";
import { debtHorizonInitialQuery } from "./DebtHorizonDrawer.hook";

const meta: Meta<typeof DebtHorizonDrawer> = {
  title: "Modules/DebtsGarage/DebtHorizonDrawer",
  component: DebtHorizonDrawer,
  parameters: { layout: "fullscreen" },
  decorators: [
    withSeededQueries((client) =>
      client.setQueryData(
        debtsGarageKeys.horizonCases(
          "overdue31To60",
          debtHorizonInitialQuery(),
          "vehicle",
        ),
        storyHorizonResult,
      ),
    ),
  ],
  args: { horizon: "overdue31To60", groupBy: "vehicle", onClose: () => {} },
};

export default meta;
type Story = StoryObj<typeof DebtHorizonDrawer>;

export const Overdue31To60: Story = {};

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
