import type { Meta } from "@storybook/react";
import React, { useMemo, useState } from "react";
import {
  QueryClient,
  QueryClientProvider,
  keepPreviousData,
  useQuery,
} from "@tanstack/react-query";
import { V2StandardTable } from "./V2StandardTable";
import { createInitialQuery } from "./utils/v2TableQuery";
import {
  orderRowClassName,
  useDemoActions,
} from "./mocks/V2StandardTable.mock";
import {
  MOCK_ORDERS,
  fetchMockOptions,
  fetchMockOrders,
} from "./mocks/V2StandardTable.mock-server";
import type { MockOrder } from "./mocks/V2StandardTable.mock-server";

const queryClient = new QueryClient();

const meta: Meta<typeof V2StandardTable> = {
  title: "Components/Organisms/V2StandardTable",
  component: V2StandardTable,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <QueryClientProvider client={queryClient}>
        <div className="h-[calc(100vh-3rem)] w-full max-w-[1280px] p-4">
          <Story />
        </div>
      </QueryClientProvider>
    ),
  ],
};

export default meta;

/** Thêm hàng tổng cho cột thành tiền (demo) */
const withAmountSummary = <T extends { key: string }>(
  columns: T[],
  summary: { total?: number } = {},
) =>
  columns.map((column) =>
    column.key === "amount"
      ? { ...column, summary: { variant: "amount" as const, ...summary } }
      : column,
  );

export const WithSummary = () => {
  const { columns, rowActions } = useDemoActions();
  return (
    <div className="flex h-full flex-col gap-2">
      <V2StandardTable<MockOrder>
        tableId="story-orders-summary-client"
        className="min-h-0 flex-1"
        mode="client"
        columns={withAmountSummary(columns)}
        items={MOCK_ORDERS}
        getRowKey={(row) => row.id}
        rowActions={rowActions}
        getRowClassName={orderRowClassName}
      />
    </div>
  );
};

/** Chọn dòng: chip "Đã chọn N · …" ở cuối bảng, bấm mở popover tổng các dòng đã chọn */
export const WithRowSelectionSummary = () => {
  const { columns, rowActions } = useDemoActions();
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  return (
    <div className="flex h-full flex-col gap-2">
      <V2StandardTable<MockOrder>
        tableId="story-orders-selection-summary"
        className="min-h-0 flex-1"
        mode="client"
        columns={withAmountSummary(columns)}
        items={MOCK_ORDERS}
        getRowKey={(row) => row.id}
        rowActions={rowActions}
        getRowClassName={orderRowClassName}
        enableRowSelection
        selectedKeys={selectedKeys}
        onSelectionChange={setSelectedKeys}
      />
    </div>
  );
};

export const WithSummaryServer = () => {
  const { columns, rowActions } = useDemoActions();
  const initialQuery = useMemo(() => createInitialQuery(), []);
  const [query, setQuery] = useState(initialQuery);
  const { data, isFetching } = useQuery({
    queryKey: ["v2-demo-orders-summary", query],
    queryFn: () => fetchMockOrders(query),
    placeholderData: keepPreviousData,
  });
  const grandTotal = MOCK_ORDERS.reduce((sum, row) => sum + row.amount, 0);

  return (
    <div className="flex h-full flex-col gap-2">
      <V2StandardTable<MockOrder>
        tableId="story-orders-summary-server"
        className="min-h-0 flex-1"
        columns={withAmountSummary(columns, { total: grandTotal })}
        items={data?.items ?? []}
        total={data?.total ?? 0}
        loading={isFetching}
        getRowKey={(row) => row.id}
        fetchOptions={fetchMockOptions}
        initialQuery={initialQuery}
        onQueryChange={setQuery}
        rowActions={rowActions}
        getRowClassName={orderRowClassName}
      />
    </div>
  );
};

export const BenchmarkParity = () => {
  const { columns, rowActions } = useDemoActions();
  const [selected, setSelected] = useState<string[]>([]);
  const parityColumns = useMemo(
    () =>
      columns.map((c) => {
        if (c.key === "customer") {
          return {
            ...c,
            summary: { variant: "label" as const, label: "Tổng cộng:" },
          };
        }
        if (c.key === "amount") {
          return { ...c, summary: { variant: "amount" as const } };
        }
        return c;
      }),
    [columns],
  );

  return (
    <div className="flex h-full flex-col gap-2">
      <V2StandardTable<MockOrder>
        tableId="story-orders-parity"
        className="min-h-0 flex-1"
        mode="client"
        columns={parityColumns}
        items={MOCK_ORDERS}
        getRowKey={(row) => row.id}
        rowActions={rowActions}
        getRowClassName={orderRowClassName}
        enableRowSelection
        selectedKeys={selected}
        onSelectionChange={setSelected}
        toolbar={{
          filterGroup: {
            title: "TRẠNG THÁI",
            items: [
              { key: "all", label: "Tất cả" },
              { key: "done", label: "Hoàn tất" },
            ],
            activeKey: "all",
            onChange: () => {},
          },
          viewModes: {
            items: [
              { key: "all", label: "Tất cả cột", isSystem: true },
              { key: "overview", label: "Tổng quan", isSystem: true },
            ],
            activeKey: "all",
            onSelect: () => {},
          },
          create: {
            label: "Đồng bộ",
            onClick: () => {},
          },
          enableFullscreen: true,
          onRefresh: () => {},
        }}
      />
    </div>
  );
};
