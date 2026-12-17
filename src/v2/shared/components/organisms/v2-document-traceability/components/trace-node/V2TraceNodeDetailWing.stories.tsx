import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import "../../traceability.locale";
import { getStageTheme } from "./V2TraceNodeCategoryHeader";
import { V2TraceNodeDetailWing } from "./V2TraceNodeDetailWing";

const meta: Meta<typeof V2TraceNodeDetailWing> = {
  title: "Components/Organisms/V2TraceNodeDetailWing",
  component: V2TraceNodeDetailWing,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="inline-flex rounded-xl border border-border bg-surface overflow-hidden">
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof V2TraceNodeDetailWing>;

export const InvoiceWing: Story = {
  args: {
    stageTheme: getStageTheme("INVOICE"),
    node: {
      id: "inv-1",
      docType: "INVOICE",
      docNo: "1925",
      title: "HĐ bán (C26TGA)",
      partnerName: "Công ty Cổ phần Tập đoàn Bảo hiểm DBV",
      date: "2026-10-15",
      amount: 6051780,
      status: "CONFIRMED",
      isCurrent: false,
      depth: 1,
      hasPermission: true,
      restricted: false,
      requiredResource: "invoices",
      metadata: {
        direction: "OUT",
        serialNo: "C26TGA",
        description: "Chi phí sửa chữa xe BKS 51L-248.03",
        preVatAmount: 5603500,
        vatRate: 8,
        vatAmount: 448280,
        discountAmount: 0,
      },
    },
    t: (k) => k,
  },
};

export const GarageCaseWing: Story = {
  args: {
    stageTheme: getStageTheme("ORDER_STOCK"),
    node: {
      id: "case-1",
      docType: "GARAGE_CASE",
      docNo: "GR-PDV2610-0017",
      title: "Vụ việc Garage",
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
        tienCoThue: 9185400,
        khachHangPhaiTra: 3133620,
        baoHiemPhaiTra: 6051780,
        tienDaThanhToan: 12103560,
        tienConPhaiThanhToan: 0,
        tongPhaiTra: 4950000,
        daChi: 5326000,
        doanhThu: 8505000,
        chiPhi: 4950000,
        loiNhuan: 3555000,
      },
    },
    t: (k) => k,
  },
};
