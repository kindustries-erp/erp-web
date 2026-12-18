import type { Meta, StoryObj } from "@storybook/react";
import { InvoiceXmlImportPanel } from "./InvoiceXmlImportPanel";
import type { InvoiceSyncProgressModel } from "./invoiceSyncTerminal.helper";

const at = Date.parse("2026-12-18T06:22:11.000Z");
const idle: InvoiceSyncProgressModel = {
  status: "idle",
  progress: 0,
  logs: [],
  terminal: true,
};
const done: InvoiceSyncProgressModel = {
  status: "done",
  progress: 100,
  terminal: true,
  logs: [
    { at, level: "info", tag: "Nhập", message: "Nhận 2 tệp XML, 1 PDF." },
    {
      at,
      level: "success",
      tag: "Nhập",
      message: "(1/2) Thêm mới, đã ghép PDF.",
      group: "inv-1",
      groupLabel: "HĐ 10781249 · C26MHA · CÔNG TY ABC",
    },
    {
      at,
      level: "warn",
      tag: "Nhập",
      message: "(2/2) Đã có, bỏ qua.",
      group: "inv-2",
      groupLabel: "HĐ 45170885 · C26MHE · CÔNG TY XYZ",
    },
    { at, level: "success", tag: "Kết thúc", message: "Hoàn tất nhập XML." },
  ],
};

const meta: Meta<typeof InvoiceXmlImportPanel> = {
  title: "Modules/InvoicesFinance/InvoiceXmlImportPanel",
  component: InvoiceXmlImportPanel,
  args: {
    step: "select",
    files: [],
    onAdd: () => undefined,
    onRemove: () => undefined,
    canEdit: true,
    progress: idle,
    progressLabels: {
      empty: "Chưa có tiến trình",
      running: "Đang nhập",
      done: "Hoàn tất",
      error: "Có lỗi",
      currentItem: "Đang xử lý",
    },
    resultRows: null,
  },
};

export default meta;
type Story = StoryObj<typeof InvoiceXmlImportPanel>;

export const Empty: Story = {};

export const FilesSelected: Story = {
  args: {
    files: [
      new File(["<x/>"], "hd-10781249.xml", { type: "text/xml" }),
      new File(["%PDF"], "hd-10781249.pdf", { type: "application/pdf" }),
    ],
  },
};

export const Result: Story = {
  args: {
    step: "result",
    progress: done,
    resultRows: [
      { key: "total", label: "Tổng file XML", value: "2" },
      {
        key: "created",
        label: "Thêm mới",
        value: "1",
        valueClassName: "text-success",
      },
      { key: "skipped", label: "Đã có", value: "1" },
      { key: "errors", label: "Lỗi", value: "0" },
    ],
  },
};
