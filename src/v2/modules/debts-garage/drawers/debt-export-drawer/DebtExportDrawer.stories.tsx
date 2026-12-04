import type { Meta, StoryObj } from "@storybook/react";
import type { ExportHistoryResponse } from "@/v2/core/export-jobs";
import {
  DEBTS_GARAGE_EXPORT_KINDS,
  debtsGarageExportHistoryKey,
} from "../../api/debtsGarageExportApi";
import { withSeededQueries } from "../../test/debtsGarage.story";
import { DebtExportDrawer } from "./DebtExportDrawer";

const history: ExportHistoryResponse = {
  items: [
    {
      jobId: "job-1",
      fileName: "Cong_no_phai_thu_garage_2026-12-04.xlsx",
      status: "COMPLETED",
      current: 100,
      total: 100,
      message: "",
      createdAt: "2026-12-04T08:00:00.000Z",
      finishedAt: "2026-12-04T08:00:02.000Z",
      canDownload: true,
    },
  ],
  total: 1,
  page: 1,
  pageSize: 10,
  totalPages: 1,
};

/** Nạp sẵn lịch sử (trang 1, 10 dòng) cho mọi loại file; bấm Xuất sẽ gọi API thật. */
const meta: Meta<typeof DebtExportDrawer> = {
  title: "Modules/DebtsGarage/DebtExportDrawer",
  component: DebtExportDrawer,
  parameters: { layout: "fullscreen" },
  decorators: [
    withSeededQueries((client) => {
      for (const kind of DEBTS_GARAGE_EXPORT_KINDS) {
        client.setQueryData(
          [...debtsGarageExportHistoryKey(kind), 1, 10],
          history,
        );
      }
    }),
  ],
  args: {
    initialKind: "customers",
    filter: { groupBy: "vehicle", scope: "outstanding" },
    queries: {},
    onClose: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof DebtExportDrawer>;

export const Receivable: Story = {};

export const Both: Story = { args: { initialKind: "all" } };

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
