import type { Meta, StoryObj } from "@storybook/react";
import { garageCashflowKeys } from "../../../api";
import { withSeededQueries } from "../../../test/garageCashflow.story";
import { GarageCashflowOverviewTab } from "./GarageCashflowOverviewTab";

const period = { from: "2026-12-01", to: "2026-12-31" };

const meta: Meta<typeof GarageCashflowOverviewTab> = {
  title: "Modules/GarageCashflow/GarageCashflowOverviewTab",
  component: GarageCashflowOverviewTab,
  decorators: [
    withSeededQueries((client) =>
      client.setQueryData(
        garageCashflowKeys.dashboard(period.from, period.to),
        {
          receiptPaid: 426_832_816,
          paymentPaid: 83_193_800,
          netPaid: 343_639_016,
          receiptExpected: 12_000_000,
          paymentExpected: 5_000_000,
          voucherCount: 38,
          months: [
            { month: "2026-11", cashIn: 200_000_000, cashOut: 307_000_000 },
            { month: "2026-12", cashIn: 426_832_816, cashOut: 83_193_800 },
          ],
        },
      ),
    ),
  ],
  args: { period, onPeriodChange: () => undefined },
};

export default meta;
type Story = StoryObj<typeof GarageCashflowOverviewTab>;

export const Default: Story = {};

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
