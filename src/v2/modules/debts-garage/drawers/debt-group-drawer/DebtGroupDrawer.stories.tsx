import type { Meta, StoryObj } from "@storybook/react";
import type { DebtDirection } from "@/v2/core/debts";
import { debtsGarageKeys } from "../../api/queries/debtsGarageKeys";
import {
  storyCasesResult,
  withSeededQueries,
} from "../../test/debtsGarage.story";
import { DebtGroupDrawer } from "./DebtGroupDrawer";
import { debtGroupInitialQuery } from "./DebtGroupDrawer.hook";

const GROUP_KEY = "30A12345";
const directions: DebtDirection[] = ["RECEIVABLE", "PAYABLE"];

const meta: Meta<typeof DebtGroupDrawer> = {
  title: "Modules/DebtsGarage/DebtGroupDrawer",
  component: DebtGroupDrawer,
  parameters: { layout: "fullscreen" },
  decorators: [
    withSeededQueries((client) => {
      for (const direction of directions) {
        client.setQueryData(
          debtsGarageKeys.cases(
            direction,
            GROUP_KEY,
            debtGroupInitialQuery(direction),
            {
              groupBy: "vehicle",
            },
          ),
          storyCasesResult(direction),
        );
      }
    }),
  ],
  args: {
    group: {
      direction: "RECEIVABLE",
      groupBy: "vehicle",
      groupKey: GROUP_KEY,
      label: GROUP_KEY,
    },
    onClose: () => undefined,
    onOpenVoucher: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof DebtGroupDrawer>;

export const Receivable: Story = {};

export const OpenedFromPayable: Story = {
  args: {
    group: {
      direction: "PAYABLE",
      groupBy: "vehicle",
      groupKey: GROUP_KEY,
      label: GROUP_KEY,
    },
  },
};

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
