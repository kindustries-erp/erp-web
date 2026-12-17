import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { V2TraceNodeBody } from "./V2TraceNodeBody";
import "../../traceability.locale";
import { getTraceabilityVisualMeta } from "../../utils/traceability.visual";
import type { TraceabilityNode } from "../../types/traceability.type";

const node: TraceabilityNode = {
  id: "case-1",
  docType: "GARAGE_CASE",
  docNo: "GR-PDV2610-0047",
  title: "Phiếu dịch vụ bảo dưỡng định kỳ",
  partnerName: "CÔNG TY TNHH CÔNG NGHIỆP MINH ĐĂNG",
  date: "2026-10-26",
  amount: 16794000,
  status: "Kết thúc",
  isCurrent: true,
  depth: 0,
  hasPermission: true,
  restricted: false,
  requiredResource: "garage",
  metadata: {
    tienDaThanhToan: 16794000,
    tienConPhaiThanhToan: 0,
    doanhThu: 15550000,
    loiNhuan: 4200000,
  },
};

const meta: Meta<typeof V2TraceNodeBody> = {
  title: "Components/Organisms/V2TraceNodeBody",
  component: V2TraceNodeBody,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-[300px] rounded-xl border border-border bg-surface">
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof V2TraceNodeBody>;

export const Compact: Story = {
  args: {
    node,
    meta: getTraceabilityVisualMeta(node),
    t: (k) => k,
  },
};

const restrictedNode = { ...node, restricted: true };

export const Restricted: Story = {
  args: {
    node: restrictedNode,
    meta: getTraceabilityVisualMeta(restrictedNode),
    t: (k) => k,
  },
};
