import type { Meta, StoryObj } from "@storybook/react";
import "../../receptionsGarage.locale";
import type { ReceptionActionsController } from "./ReceptionActions.hook";
import { ReceptionConfirmModals } from "./ReceptionConfirmModals";
import { ReceptionConfirm } from "./ReceptionDrawer.type";

const actions = (over: Partial<ReceptionActionsController>) =>
  ({
    confirm: ReceptionConfirm.RECEIVE,
    reason: "",
    setReason: () => undefined,
    missing: { angles: [], items: [] },
    run: async () => undefined,
    close: () => undefined,
    running: false,
    ...over,
  }) as unknown as ReceptionActionsController;

const meta: Meta<typeof ReceptionConfirmModals> = {
  title: "Modules/VehicleReceptionsGarage/ReceptionConfirmModals",
  component: ReceptionConfirmModals,
  args: { receptionNo: "TN-031226-001", actions: actions({}) },
};
export default meta;
type Story = StoryObj<typeof ReceptionConfirmModals>;

export const Receive: Story = {};
export const ReceiveMissingPhotos: Story = {
  args: {
    actions: actions({
      missing: { angles: ["Đầu xe", "Taplo"], items: ["Gương chiếu hậu"] },
    }),
  },
};
export const Cancel: Story = {
  args: { actions: actions({ confirm: ReceptionConfirm.CANCEL }) },
};
export const Delete: Story = {
  args: { actions: actions({ confirm: ReceptionConfirm.DELETE }) },
};
