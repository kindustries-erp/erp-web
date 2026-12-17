import type { Meta, StoryObj } from "@storybook/react";

import "../../../cashflow-vouchers.locale";
import { cashflowAllocationsFixture } from "../../../test/cashflowVouchers.fixtures";
import { CashflowAllocationList } from "./CashflowAllocationList";

const meta: Meta<typeof CashflowAllocationList> = {
  title: "Core/CashflowVouchers/CashflowAllocationList",
  component: CashflowAllocationList,
  tags: ["autodocs"],
  args: { rows: cashflowAllocationsFixture, hasCase: true },
};

export default meta;
type Story = StoryObj<typeof CashflowAllocationList>;

/** Có dòng đã đảo (sửa số tiền) và dòng đang trừ. */
export const Default: Story = {};

export const NoCase: Story = { args: { rows: [], hasCase: false } };

export const Empty: Story = { args: { rows: [] } };

export const Loading: Story = { args: { rows: undefined, loading: true } };

export const Error: Story = { args: { rows: undefined, error: true } };
