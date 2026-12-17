import type { Meta, StoryObj } from "@storybook/react";
import "../../traceability.locale";
import {
  TraceabilityLayoutDirection,
  TraceabilityViewMode,
  type TraceabilityGraphData,
} from "../../types/traceability.type";
import { V2TraceViewContent } from "./V2TraceViewContent";

const sampleGraph: TraceabilityGraphData = {
  rootId: "case-1",
  rootType: "GARAGE_CASE",
  nodes: [
    {
      id: "case-1",
      docType: "GARAGE_CASE",
      docNo: "GR-PDV2610-0017",
      title: "Phiếu dịch vụ / Vụ việc Garage",
      partnerName: "Nguyễn Thị Mỹ Nhanh",
      date: "2026-10-08",
      amount: 9185400,
      status: "Hoàn tất",
      isCurrent: true,
      depth: 0,
      hasPermission: true,
      restricted: false,
      requiredResource: "garage",
      metadata: {
        bienSoXe: "51L24803",
        tienConPhaiThanhToan: 0,
        tongPhaiTra: 4950000,
      },
    },
    {
      id: "inv-1",
      docType: "INVOICE",
      docNo: "1925",
      title: "HĐ bán (C26TGA)",
      partnerName: "Công ty Bảo hiểm DBV",
      date: "2026-10-15",
      amount: 6051780,
      status: "CONFIRMED",
      isCurrent: false,
      depth: 1,
      hasPermission: true,
      restricted: false,
      requiredResource: "invoices",
      metadata: { direction: "OUT", description: "Chi phí sửa chữa xe" },
    },
  ],
  edges: [
    {
      id: "e-case-inv",
      source: "case-1",
      target: "inv-1",
      relationType: "INVOICED_FROM",
      label: "Doanh thu dịch vụ (HĐ Bán)",
      isTransitive: false,
    },
  ],
  summary: {
    totalAmount: 9185400,
    totalNetOffAmount: 6051780,
    matchRatio: 66,
    directCount: 1,
    transitiveCount: 0,
  },
};

const meta: Meta<typeof V2TraceViewContent> = {
  title: "Components/Organisms/V2TraceViewContent",
  component: V2TraceViewContent,
  tags: ["autodocs"],
};
export default meta;

type Story = StoryObj<typeof V2TraceViewContent>;

export const CanvasView: Story = {
  args: {
    loading: false,
    graph: sampleGraph,
    viewMode: TraceabilityViewMode.CANVAS,
    direction: TraceabilityLayoutDirection.HORIZONTAL,
    allowEdit: false,
    isFullscreen: false,
    canLink: false,
    onToggleDirection: () => undefined,
    onUnlinkNode: () => undefined,
  },
};

export const TableView: Story = {
  args: {
    ...CanvasView.args,
    viewMode: TraceabilityViewMode.TABLE,
  },
};
