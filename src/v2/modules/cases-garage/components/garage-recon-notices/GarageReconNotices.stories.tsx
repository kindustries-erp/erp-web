import type { Meta, StoryObj } from "@storybook/react";
import { reconciliationGarageWebLocale } from "../../reconciliationGarageWeb.locale";
import { GarageReconNotices } from "./GarageReconNotices";

const TEXT = reconciliationGarageWebLocale.vi.page as unknown as Record<
  string,
  string
>;

const meta: Meta<typeof GarageReconNotices> = {
  title: "Modules/CasesGarage/GarageReconNotices",
  component: GarageReconNotices,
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
type Story = StoryObj<typeof GarageReconNotices>;

/** Nháp đã đổi ở tab khác. */
export const Conflict: Story = { args: { conflict: true } };
/** Hàng đã điền phải chuyển chỗ sau khi lấy số liệu mới. */
export const Moved: Story = { args: { moved: 2 } };
export const Mobile: Story = { args: { isMobile: true } };
export const ReadOnly: Story = { args: { canUpdate: false } };
