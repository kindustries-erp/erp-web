import type { Meta, StoryObj } from "@storybook/react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  InvoiceHeaderActions,
  type InvoiceHeaderActionsProps,
} from "./InvoiceShapePage.actions.header";

function HeaderActionsStory(props: Omit<InvoiceHeaderActionsProps, "t">) {
  const { t } = useV2Translation();
  return <InvoiceHeaderActions {...props} t={t} />;
}

const meta: Meta<typeof HeaderActionsStory> = {
  title: "Modules/InvoicesFinance/InvoiceHeaderActions",
  component: HeaderActionsStory,
  args: {
    canUpdate: true,
    selectedCount: 0,
    onBulkCategory: () => undefined,
    onOpen: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof HeaderActionsStory>;

/** Nút "Đồng bộ" + dropdown đủ hai nhóm */
export const Default: Story = {};

/** Đang chọn dòng: hiện thêm nút "Phân loại (n)" */
export const WithSelection: Story = { args: { selectedCount: 3 } };

/** Chỉ có quyền xem: chỉ còn nhóm Tra cứu */
export const ReadOnly: Story = { args: { canUpdate: false } };

/** Có lượt đồng bộ chạy nền: icon xoay kèm chấm báo */
export const SyncRunning: Story = { args: { syncRunning: true } };
