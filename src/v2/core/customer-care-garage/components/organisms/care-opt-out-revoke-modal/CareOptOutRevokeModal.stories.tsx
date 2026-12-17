import type { Meta, StoryObj } from "@storybook/react";
import { CareStoryProvider } from "../../../test/CareStoryProvider";
import { careOptOutRow } from "../../../test/customerCare.fixtures";
import { CareOptOutRevokeModal } from "./CareOptOutRevokeModal";

const meta: Meta<typeof CareOptOutRevokeModal> = {
  title: "Core/CustomerCareGarage/CareOptOutRevokeModal",
  component: CareOptOutRevokeModal,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <CareStoryProvider>
        <Story />
      </CareStoryProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof CareOptOutRevokeModal>;

/** Cờ do nhân viên thêm: lý do không bắt buộc. */
export const StaffFlag: Story = {
  args: { target: careOptOutRow("STAFF"), onClose: () => {} },
};

/** Khách rút đồng ý trên Zalo: bắt buộc ghi lý do. */
export const ZaloWithdraw: Story = {
  args: { target: careOptOutRow("ZALO_WITHDRAW"), onClose: () => {} },
};
