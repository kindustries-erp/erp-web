import type { Meta, StoryObj } from "@storybook/react";
import { V2SyncProgress } from "./V2SyncProgress";
import type { V2SyncProgressEntry } from "./V2SyncProgress.type";

const labels = {
  empty: "Chưa có tiến trình nào...",
  running: "Đang đồng bộ",
  done: "Hoàn tất",
  error: "Đồng bộ thất bại",
};

const now = Date.now();
const sampleLogs: V2SyncProgressEntry[] = [
  { at: now - 9000, message: "Đang khởi tạo tiến trình đồng bộ..." },
  { at: now - 6000, message: "Đang lấy danh sách hóa đơn (trang 1)..." },
  { at: now - 3000, message: "Đang tải chi tiết & XML (3/10)..." },
  { at: now, message: "Đã tải xong 10 hóa đơn", level: "success" },
];

const meta: Meta<typeof V2SyncProgress> = {
  title: "Components/Molecules/V2SyncProgress",
  component: V2SyncProgress,
  tags: ["autodocs"],
  args: { status: "idle", logs: [], labels },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof V2SyncProgress>;

export const Idle: Story = {};
export const Running: Story = {
  args: {
    status: "running",
    progress: 45,
    currentItem: "HĐ 1847 · C26MSP · CÔNG TY ABC",
    logs: sampleLogs.slice(0, 3),
  },
};
export const Indeterminate: Story = {
  args: {
    status: "running",
    progress: undefined,
    logs: sampleLogs.slice(0, 1),
  },
};
export const Done: Story = {
  args: { status: "done", logs: sampleLogs },
};
export const Error: Story = {
  args: {
    status: "error",
    progress: 30,
    logs: [
      ...sampleLogs.slice(0, 2),
      {
        at: now,
        message: "Token Cổng Thuế hết hạn",
        level: "error",
      },
    ],
  },
};

const terminalLogs: V2SyncProgressEntry[] = [
  { at: now - 9000, message: "Phiên Cổng Thuế hợp lệ", tag: "Phiên" },
  { at: now - 8000, message: "Lấy danh sách: 2 hóa đơn", tag: "DS" },
  {
    at: now - 7000,
    message: "Thêm mới",
    level: "success",
    tag: "Lưu",
    group: "1",
    groupLabel: "HĐ 1847 · C26MSP",
  },
  {
    at: now - 6000,
    message: "Đã tải XML",
    tag: "XML",
    group: "1",
    groupLabel: "HĐ 1847 · C26MSP",
  },
  {
    at: now - 5000,
    message: "Đã có, bỏ qua",
    level: "warn",
    tag: "Lưu",
    group: "2",
    groupLabel: "HĐ 1848 · C26MSP",
  },
  {
    at: now - 4000,
    message: "Không tải được XML: timeout",
    level: "error",
    tag: "XML",
    group: "2",
    groupLabel: "HĐ 1848 · C26MSP",
  },
  {
    at: now,
    message: "Hoàn tất: 1 mới, 1 đã có, 1 lỗi",
    level: "warn",
    tag: "Xong",
  },
];

/** Chế độ terminal: toolbar lọc / sao chép / tự cuộn và gom dòng theo hóa đơn */
export const Terminal: Story = {
  args: { status: "running", progress: 60, logs: terminalLogs, terminal: true },
};
