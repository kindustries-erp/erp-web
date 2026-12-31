import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { useV2HeaderFilters } from "../hooks/V2StandardTable.filter.hook";
import { useV2TableState } from "../hooks/V2StandardTable.state.hook";
import { headerFilter } from "../utils/v2HeaderFilterBuilder";
import { V2TableEmptyNotice } from "./V2TableEmptyNotice";

const COLUMNS = [
  { key: "period", ...headerFilter.date("Kỳ") },
  { key: "status", ...headerFilter("Trạng thái") },
];
const COLUMNS_BY_KEY = new Map(COLUMNS.map((column) => [column.key, column]));
const client = new QueryClient();

const Demo = ({ initialQuery }: { initialQuery: Partial<V2TableQuery> }) => {
  const state = useV2TableState({ initialQuery });
  const filters = useV2HeaderFilters({
    tableId: "story-empty-notice",
    columnsByKey: COLUMNS_BY_KEY,
    fetchOptionsForKey: () => undefined,
    filtersStrFor: () => undefined,
  });
  return (
    <V2TableEmptyNotice
      columns={COLUMNS}
      state={state}
      filters={filters}
      emptyLabel="Không có phiếu dịch vụ nào"
    />
  );
};

const meta: Meta<typeof Demo> = {
  title: "Components/Organisms/V2StandardTable/V2TableEmptyNotice",
  component: Demo,
  decorators: [
    (Story) => (
      <QueryClientProvider client={client}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Demo>;

const PERIOD = { period: { from: "2026-12-01", to: "2026-12-31" } };

export const KeywordAndFilters: Story = {
  args: {
    initialQuery: {
      search: "30A",
      columnFilters: { status: ["Báo giá"] },
      dateRanges: PERIOD,
    },
  },
};

export const KeywordAndPeriod: Story = {
  args: { initialQuery: { search: "30A", dateRanges: PERIOD } },
};

export const NoCondition: Story = { args: { initialQuery: {} } };
