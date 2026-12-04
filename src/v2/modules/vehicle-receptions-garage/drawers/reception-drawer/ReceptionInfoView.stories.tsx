import type { Meta, StoryObj } from "@storybook/react";
import { ReceptionStatus } from "@/v2/core/vehicle-receptions";
import { receptionDetail } from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import "../../receptionsGarage.locale";
import { toReceptionForm } from "./ReceptionDrawer.helper";
import { ReceptionInfoView } from "./ReceptionInfoView";

const detail = receptionDetail({
  status: ReceptionStatus.RECEIVED,
  receivedAt: "2026-12-03T02:30:00.000Z",
});

const meta: Meta<typeof ReceptionInfoView> = {
  title: "Modules/VehicleReceptionsGarage/ReceptionInfoView",
  component: ReceptionInfoView,
  args: { detail, form: toReceptionForm(detail) },
};
export default meta;
type Story = StoryObj<typeof ReceptionInfoView>;

export const Received: Story = {};
export const Cancelled: Story = {
  args: {
    detail: receptionDetail({
      status: ReceptionStatus.CANCELLED,
      cancelledReason: "Khách đổi ý, không sửa nữa",
    }),
  },
};
