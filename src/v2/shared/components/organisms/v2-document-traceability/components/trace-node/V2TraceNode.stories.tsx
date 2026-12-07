import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { ReactFlowProvider } from "@xyflow/react";
import { V2TraceNode } from "./V2TraceNode";
import "../../traceability.locale";
import type { TraceabilityNode } from "../../types/traceability.type";

const base: TraceabilityNode = {
  id: "bank-1",
  docType: "BANK_TXN",
  docNo: "UNC-77",
  title: "Chuyển khoản mua hàng",
  date: "2026-10-26",
  amount: 1413720,
  status: "Đã hạch toán",
  isCurrent: false,
  depth: 1,
  hasPermission: true,
  restricted: false,
  requiredResource: "",
};

const meta: Meta<typeof V2TraceNode> = {
  title: "Components/Organisms/V2TraceNode",
  component: V2TraceNode,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <ReactFlowProvider>
        <div className="w-[340px] p-4">
          <Story />
        </div>
      </ReactFlowProvider>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof V2TraceNode>;

const asProps = (node: TraceabilityNode, extra = {}) =>
  ({
    id: node.id,
    type: "traceabilityNode",
    selected: false,
    data: { node, allowEdit: false, actions: {}, ...extra },
  }) as never;

export const Payment: Story = { args: asProps(base) as never };

export const ExpandedGarageCase: Story = {
  args: asProps(
    {
      ...base,
      id: "case-1",
      docType: "GARAGE_CASE",
      docNo: "GR-PDV2610-0047",
      title: "Phiếu dịch vụ bảo dưỡng (51K-12345)",
      partnerName: "CÔNG TY TNHH CÔNG NGHIỆP MINH ĐĂNG",
      amount: 16794000,
      status: "Kết thúc",
      isCurrent: true,
      depth: 0,
      metadata: {
        tienDaThanhToan: 16794000,
        tienConPhaiThanhToan: 0,
        doanhThu: 15550000,
        loiNhuan: 4200000,
      },
    },
    { isExpanded: true, handleRole: "start" },
  ) as never,
};

export const InboundInvoiceCollapsedBranch: Story = {
  args: asProps(
    {
      ...base,
      id: "inv-1",
      docType: "INVOICE",
      docNo: "2148",
      title: "HĐ mua",
      partnerName: "CTY HAPS",
      metadata: { taxInvoiceStatus: 3 },
    },
    {
      handleRole: "middle",
      collapsedChildrenCount: 2,
      collapsedGroupId: "branch-group-inv-1",
    },
  ) as never,
};

export const Restricted: Story = {
  args: asProps({
    ...base,
    restricted: true,
    requiredResource: "bank",
  }) as never,
};
