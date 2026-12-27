import type { Meta, StoryObj } from "@storybook/react";
import { debtsGarageKeys } from "../../api/queries/debtsGarageKeys";
import {
  storyExcessResult,
  withSeededQueries,
} from "../../test/debtsGarage.story";
import { DebtExcessDrawer } from "./DebtExcessDrawer";
import { debtExcessInitialQuery } from "./DebtExcessDrawer.hook";

const meta: Meta<typeof DebtExcessDrawer> = {
  title: "Modules/DebtsGarage/DebtExcessDrawer",
  component: DebtExcessDrawer,
  parameters: { layout: "fullscreen" },
  decorators: [
    withSeededQueries((client) =>
      client.setQueryData(
        debtsGarageKeys.excessCases(
          "supplier-excess",
          debtExcessInitialQuery(),
        ),
        storyExcessResult,
      ),
    ),
  ],
  args: { kind: "supplier-excess", onClose: () => {} },
};

export default meta;
type Story = StoryObj<typeof DebtExcessDrawer>;

export const SupplierExcess: Story = {};

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
