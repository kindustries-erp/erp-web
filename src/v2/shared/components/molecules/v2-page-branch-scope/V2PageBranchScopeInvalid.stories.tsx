import type { Meta, StoryObj } from "@storybook/react";
import { V2PageBranchScopeInvalid } from "./V2PageBranchScopeInvalid";

const meta: Meta<typeof V2PageBranchScopeInvalid> = {
  title: "V2/Shared/Molecules/V2PageBranchScopeInvalid",
  component: V2PageBranchScopeInvalid,
  args: { reason: "notFound", onRetry: () => undefined },
};
export default meta;

type Story = StoryObj<typeof V2PageBranchScopeInvalid>;

export const NotFound: Story = {};
export const LoadError: Story = { args: { reason: "loadError" } };
