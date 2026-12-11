import type { Meta, StoryObj } from "@storybook/react";
import { garageCashflowKeys } from "../../api";
import {
  storyAllocations,
  storyCases,
  storyVoucher,
  withSeededQueries,
} from "../../test/garageCashflow.story";
import { GarageCashflowDrawer } from "./GarageCashflowDrawer";
import { GarageCashflowDrawerMode } from "./GarageCashflowDrawer.type";

/** Nạp sẵn chi tiết, phân bổ và gợi ý phiếu DV; bấm Lưu sẽ gọi API thật. */
const meta: Meta<typeof GarageCashflowDrawer> = {
  title: "Modules/GarageCashflow/GarageCashflowDrawer",
  component: GarageCashflowDrawer,
  parameters: { layout: "fullscreen" },
  decorators: [
    withSeededQueries((client) => {
      client.setQueryData(
        garageCashflowKeys.detail(storyVoucher.id),
        storyVoucher,
      );
      client.setQueryData(
        garageCashflowKeys.allocations(storyVoucher.id),
        storyAllocations,
      );
      client.setQueryData(
        [...garageCashflowKeys.all, "case-lookup", ""],
        storyCases,
      );
    }),
  ],
  args: {
    state: { mode: GarageCashflowDrawerMode.VIEW, recordId: storyVoucher.id },
    onClose: () => undefined,
    onModeChange: () => undefined,
    canUpdate: true,
  },
};

export default meta;
type Story = StoryObj<typeof GarageCashflowDrawer>;

export const View: Story = {};

export const Create: Story = {
  args: { state: { mode: GarageCashflowDrawerMode.CREATE } },
};

export const Edit: Story = {
  args: {
    state: { mode: GarageCashflowDrawerMode.EDIT, recordId: storyVoucher.id },
  },
};

export const Mobile: Story = {
  args: { state: { mode: GarageCashflowDrawerMode.CREATE } },
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
