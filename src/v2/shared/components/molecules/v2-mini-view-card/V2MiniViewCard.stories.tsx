import type { Meta, StoryObj } from "@storybook/react";
import type { MiniViewEntry } from "@/v2/shared/stores/useV2MiniViewStore";
import { V2MiniViewCard } from "./V2MiniViewCard";
import type { MiniViewAdapterHook } from "./V2MiniViewCard.type";

const baseEntry: MiniViewEntry = {
  instanceId: "garage_case:demo-1",
  docType: "garage_case",
  recordId: "demo-1",
  title: "GN-PDV2612-0018",
  subtitle: "51H-208.66 · Công ty NOVA",
  statusLabel: "Đang làm",
  x: 24,
  y: 64,
  width: 360,
  height: null,
  isPinned: false,
  isMinimized: false,
  zIndex: 30,
};

const demoAdapter: MiniViewAdapterHook = (entry) => ({
  loading: false,
  title: entry.title,
  subtitle: entry.subtitle,
  statusLabel: entry.statusLabel,
  summaryFields: [
    { label: "Biển số", value: "51H-208.66" },
    { label: "Khách hàng", value: "Công ty NOVA" },
    { label: "Tổng tiền", value: "13.370.400 đ", tone: "primary" },
    { label: "Cố vấn", value: "Trần Quang Duy" },
  ],
  detailSections: [
    {
      title: "Thông tin phiếu",
      fields: [
        { label: "SĐT", value: "0909123456" },
        { label: "Đã thu", value: "5.000.000 đ", tone: "success" },
      ],
    },
  ],
  lineItems: [
    {
      id: "1",
      name: "Bảo dưỡng định kỳ 40.000km",
      qty: 1,
      total: "8.500.000 đ",
    },
  ],
  tabs: [
    { key: "detail", label: "Chi tiết" },
    { key: "financials", label: "Tài chính" },
  ],
  onOpenFullDrawer: () => {},
});

const meta: Meta<typeof V2MiniViewCard> = {
  title: "Shared/Molecules/V2MiniViewCard",
  component: V2MiniViewCard,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof V2MiniViewCard>;

export const Default: Story = {
  args: {
    entry: baseEntry,
    useAdapter: demoAdapter,
    canOpenFullDrawer: true,
  },
};

export const Pinned: Story = {
  args: {
    entry: { ...baseEntry, isPinned: true, zIndex: 615 },
    useAdapter: demoAdapter,
    canOpenFullDrawer: true,
  },
};

export const CustomRenderStats: Story = {
  args: {
    entry: baseEntry,
    useAdapter: demoAdapter,
    canOpenFullDrawer: true,
    extraProps: { highlightLabel: "Ưu tiên giao trong ngày" },
    renderStats: ({ entry }) => (
      <div className="rounded-lg border border-border bg-muted/40 p-2 text-xs">
        {String(entry.extraProps?.highlightLabel ?? "")}
      </div>
    ),
  },
};
