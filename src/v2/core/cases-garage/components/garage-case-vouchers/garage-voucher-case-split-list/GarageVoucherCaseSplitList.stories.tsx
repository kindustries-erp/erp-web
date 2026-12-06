import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseVouchers.locale";
import type { GarageVoucherCaseSplitItem } from "../garageVoucherCaseSplit.rule";
import { GarageVoucherCaseSplitList } from "./GarageVoucherCaseSplitList";

const meta: Meta<typeof GarageVoucherCaseSplitList> = {
  title: "Core/CasesGarage/GarageVoucherCaseSplitList",
  component: GarageVoucherCaseSplitList,
  tags: ["autodocs"],
};
export default meta;
type Story = StoryObj<typeof GarageVoucherCaseSplitList>;

const sample: GarageVoucherCaseSplitItem[] = [
  {
    key: "1",
    caseId: "a",
    caseCode: "DV-0001",
    amount: 6_000_000,
    revenue: 12_000_000,
    balance: 5_000_000,
  },
  {
    key: "2",
    caseId: "b",
    caseCode: "DV-0002",
    amount: 2_000_000,
    revenue: 4_000_000,
    balance: 4_000_000,
  },
];

const Controlled = ({
  initial,
  total,
}: {
  initial: GarageVoucherCaseSplitItem[];
  total: number | null;
}) => {
  const [items, setItems] = React.useState(initial);
  return (
    <div className="max-w-3xl">
      <GarageVoucherCaseSplitList
        total={total}
        items={items}
        onChange={setItems}
        voucherType="RECEIPT"
        renderCasePicker={(item) => (
          <span className="text-sm">{item.caseCode ?? "Chọn phiếu DV"}</span>
        )}
      />
    </div>
  );
};

export const TwoCases: Story = {
  render: () => <Controlled initial={sample} total={10_000_000} />,
};

export const OverTotal: Story = {
  render: () => <Controlled initial={sample} total={7_000_000} />,
};

export const NoRevenue: Story = {
  render: () => (
    <Controlled
      initial={sample.map((i) => ({ ...i, revenue: 0 }))}
      total={10_000_000}
    />
  ),
};

export const Empty: Story = {
  render: () => <Controlled initial={[]} total={10_000_000} />,
};
