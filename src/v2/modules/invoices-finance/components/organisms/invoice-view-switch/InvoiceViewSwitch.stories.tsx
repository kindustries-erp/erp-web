import type { Meta, StoryObj } from "@storybook/react";
import { V2PageTabsContext } from "@/v2/shared/components/molecules/v2-tab-panel";
import { InvoiceViewSwitch } from "./InvoiceViewSwitch";

const meta: Meta<typeof InvoiceViewSwitch> = {
  title: "Modules/InvoicesFinance/InvoiceViewSwitch",
  component: InvoiceViewSwitch,
  args: { direction: "IN", view: "lines" },
  decorators: [
    (Story) => (
      <V2PageTabsContext.Provider
        value={{ activeTab: "in-lines", slots: {}, selectTab: () => undefined }}
      >
        <Story />
      </V2PageTabsContext.Provider>
    ),
  ],
};

export default meta;

export const Default: StoryObj<typeof InvoiceViewSwitch> = {};
