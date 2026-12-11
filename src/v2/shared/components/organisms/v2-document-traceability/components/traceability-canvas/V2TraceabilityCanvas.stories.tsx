import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { V2TraceabilityCanvas } from "./V2TraceabilityCanvas";
import "../../traceability.locale";
import {
  TraceabilityLayoutDirection,
  type TraceabilityGraphData,
  type TraceabilityNode,
} from "../../types/traceability.type";

const doc = (
  id: string,
  docType: TraceabilityNode["docType"],
  docNo: string,
  extra: Partial<TraceabilityNode> = {},
): TraceabilityNode => ({
  id,
  docType,
  docNo,
  title: `Chứng từ ${docNo}`,
  date: "2026-10-26",
  amount: 1413720,
  isCurrent: id === "root",
  depth: id === "root" ? 0 : 1,
  hasPermission: true,
  restricted: false,
  requiredResource: "",
  ...extra,
});

const sample: TraceabilityGraphData = {
  rootId: "root",
  rootType: "INVOICE",
  nodes: [
    doc("root", "INVOICE", "2148", { partnerName: "CÔNG TY CỔ PHẦN HAPS" }),
    doc("bank", "BANK_TXN", "UNC-77", { netOffAmount: 500000 }),
    doc("po", "PURCHASE_ORDER", "PO-12"),
    doc("je", "JOURNAL_ENTRY", "GL-9"),
  ],
  edges: [
    {
      id: "e1",
      source: "root",
      target: "bank",
      relationType: "NET_OFF",
      isTransitive: false,
      label: "Thanh toán: 500.000 đ",
    },
    {
      id: "e2",
      source: "po",
      target: "root",
      relationType: "INVOICED_FROM",
      isTransitive: false,
    },
    {
      id: "e3",
      source: "root",
      target: "je",
      relationType: "JOURNAL_POSTED",
      isTransitive: true,
      label: "Bút toán (HĐ mua)",
    },
  ],
  summary: {
    totalAmount: 1413720,
    totalNetOffAmount: 500000,
    matchRatio: 0.35,
    directCount: 2,
    transitiveCount: 1,
  },
};

const meta: Meta<typeof V2TraceabilityCanvas> = {
  title: "Components/Organisms/V2TraceabilityCanvas",
  component: V2TraceabilityCanvas,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div style={{ height: 520 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof V2TraceabilityCanvas>;

export const Horizontal: Story = {
  args: {
    graph: sample,
    direction: TraceabilityLayoutDirection.HORIZONTAL,
    allowEdit: false,
  },
};

export const VerticalEditing: Story = {
  args: {
    graph: sample,
    direction: TraceabilityLayoutDirection.VERTICAL,
    allowEdit: true,
    onAddLink: () => undefined,
    onUnlinkNode: () => undefined,
    onOpenDocument: () => undefined,
    onToggleDirection: () => undefined,
  },
};

const garageBranched: TraceabilityGraphData = {
  rootId: "case-1",
  rootType: "GARAGE_CASE",
  nodes: [
    doc("case-1", "GARAGE_CASE", "GR-PDV2610-0047", {
      isCurrent: true,
      depth: 0,
      partnerName: "CÔNG TY TNHH CÔNG NGHIỆP MINH ĐĂNG",
      amount: 16794000,
      status: "Kết thúc",
      metadata: { tienDaThanhToan: 16794000, tienConPhaiThanhToan: 0 },
    }),
    doc("inv-1", "INVOICE", "1968", {
      depth: 1,
      partnerName: "CÔNG TY TNHH CÔNG NGHIỆP MINH ĐĂNG",
      amount: 16794000,
      status: "Đã xuất",
    }),
    doc("bank-1", "BANK_TXN", "PT-2610-0018", {
      depth: 1,
      partnerName: "CÔNG TY TNHH CÔNG NGHIỆP MINH ĐĂNG",
      netOffAmount: 16794000,
      status: "Đã thu",
      metadata: { isOffSystem: true },
    }),
    doc("gl-1", "JOURNAL_ENTRY", "GL-1968", {
      depth: 2,
      amount: 16794000,
      status: "Đã ghi sổ",
    }),
  ],
  edges: [
    {
      id: "e-case-inv",
      source: "case-1",
      target: "inv-1",
      relationType: "CASE_ATTACHED",
      isTransitive: false,
      label: "HĐ bán ra",
    },
    {
      id: "e-case-bank",
      source: "case-1",
      target: "bank-1",
      relationType: "NET_OFF",
      isTransitive: false,
      label: "Thu ngoài ERP: 16.794.000 đ",
    },
    {
      id: "e-inv-gl",
      source: "inv-1",
      target: "gl-1",
      relationType: "JOURNAL_POSTED",
      isTransitive: true,
      label: "Bút toán (HĐ bán)",
    },
  ],
  summary: {
    totalAmount: 16794000,
    totalNetOffAmount: 16794000,
    matchRatio: 1,
    directCount: 2,
    transitiveCount: 1,
  },
};

export const GarageBranchedObstacleFree: Story = {
  args: {
    graph: garageBranched,
    direction: TraceabilityLayoutDirection.HORIZONTAL,
    allowEdit: false,
    onToggleDirection: () => undefined,
  },
};
