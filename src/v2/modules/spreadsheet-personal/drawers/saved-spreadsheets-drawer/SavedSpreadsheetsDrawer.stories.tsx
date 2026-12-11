import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { spreadsheetPersonalKeys } from "../../api/useSpreadsheetPersonalQueries";
import type { SpreadsheetPersonalListResponse } from "../../api/spreadsheetPersonalApi.types";
import { SavedSpreadsheetsDrawer } from "./SavedSpreadsheetsDrawer";

const LIST: SpreadsheetPersonalListResponse = {
  items: [
    {
      id: "wb-1",
      title: "Dự toán chi phí Q1",
      description: null,
      activeSheetId: null,
      sheetCount: 2,
      createdAt: "2026-12-01T08:00:00.000Z",
      updatedAt: "2026-12-08T09:30:00.000Z",
      isDeleted: false,
    },
    {
      id: "wb-2",
      title: "Theo dõi công nợ",
      description: null,
      activeSheetId: null,
      sheetCount: 1,
      createdAt: "2026-11-20T08:00:00.000Z",
      updatedAt: "2026-12-05T14:10:00.000Z",
      isDeleted: false,
    },
  ],
  pagination: {
    page: 1,
    pageSize: 50,
    total: 2,
    totalPages: 1,
    next: null,
    previous: null,
  },
};

/** Nạp sẵn danh sách vào cache để story không gọi API. */
const seeded = () => {
  const client = new QueryClient();
  client.setQueryData(
    spreadsheetPersonalKeys.list({ page: 1, pageSize: 50, search: undefined }),
    LIST,
  );
  return client;
};

const meta: Meta<typeof SavedSpreadsheetsDrawer> = {
  title: "Modules/SpreadsheetPersonal/SavedSpreadsheetsDrawer",
  component: SavedSpreadsheetsDrawer,
  decorators: [
    (Story) => (
      <QueryClientProvider client={seeded()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof SavedSpreadsheetsDrawer>;

export const Default: Story = {
  args: {
    open: true,
    activeWorkbookId: "wb-1",
    onClose: () => {},
    onSelectWorkbook: () => {},
  },
};
