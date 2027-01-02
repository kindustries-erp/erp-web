import type { Meta, StoryObj } from "@storybook/react";
import { reconciliationVi } from "../../../locales/reconciliation.vi";
import { ReconciliationNotices } from "./ReconciliationNotices";

const TEXT = reconciliationVi.page as unknown as Record<string, string>;

const meta: Meta<typeof ReconciliationNotices> = {
  title: "V2/Core/Reconciliation/ReconciliationNotices",
  component: ReconciliationNotices,
  args: {
    conflict: false,
    onReload: () => undefined,
    reloading: false,
    moved: 0,
    isMobile: false,
    canUpdate: true,
    issues: [],
    k: (key, vars = {}) =>
      (TEXT[key.replace("page.", "")] ?? key).replace("{{count}}", () =>
        String(vars.count),
      ),
  },
};
export default meta;
type Story = StoryObj<typeof ReconciliationNotices>;

/** Nháp đã đổi ở tab khác. */
export const Conflict: Story = { args: { conflict: true } };
/** Hàng đã điền phải chuyển chỗ sau khi lấy số liệu mới. */
export const Moved: Story = { args: { moved: 2 } };
export const Mobile: Story = { args: { isMobile: true } };
export const ReadOnly: Story = { args: { canUpdate: false } };
