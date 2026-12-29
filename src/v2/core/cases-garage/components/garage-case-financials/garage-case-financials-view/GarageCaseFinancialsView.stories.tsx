import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseFinancials.locale";
import { financialSummary } from "../mocks/garageCaseFinancials.fixture";
import { GarageCaseFinancialsView } from "./GarageCaseFinancialsView";

const meta: Meta<typeof GarageCaseFinancialsView> = {
  title: "Core/CasesGarage/GarageCaseFinancialsView",
  component: GarageCaseFinancialsView,
};

export default meta;

type Story = StoryObj<typeof GarageCaseFinancialsView>;

export const TotalsOnly: Story = { args: { summary: financialSummary() } };
export const WithLines: Story = {
  args: { summary: financialSummary(), children: <p>Danh sách khoản</p> },
};
export const Loading: Story = { args: { loading: true } };
export const Failed: Story = { args: { failed: true } };
