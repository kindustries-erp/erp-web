import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { V2ErpResource } from "@/v2/shared/types/v2-rbac";
import { createInventoryMovementsKeys } from "../../../api/inventoryMovementsKeys";
import { stockWarehouseApiFixture } from "../../../stockWarehouse.fixture";
import { StockIssueWarehouseField } from "./StockIssueWarehouseField";

const meta: Meta<typeof StockIssueWarehouseField> = {
  title: "V2/Core/InventoryMovements/StockIssueWarehouseField",
  component: StockIssueWarehouseField,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    warehouses: {
      api: stockWarehouseApiFixture,
      tableId: "story-warehouses",
      permissionCollection: V2ErpResource.GARAGE_WAREHOUSES,
    },
    keys: createInventoryMovementsKeys(["story-stock"]),
    t: (key: string, fallback?: string) => fallback ?? key,
    value: "",
    viewing: false,
    onChange: () => {},
  },
};
export default meta;

type Story = StoryObj<typeof StockIssueWarehouseField>;

export const TuChonKho: Story = {};
export const DaChon: Story = { args: { value: "w-shop" } };
export const ChiXem: Story = { args: { value: "w-main", viewing: true } };
