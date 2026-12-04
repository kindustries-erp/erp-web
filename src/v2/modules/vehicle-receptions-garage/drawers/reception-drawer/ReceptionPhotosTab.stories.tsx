import type { Meta, StoryObj } from "@storybook/react";
import { ReceptionStage, ReceptionStatus } from "@/v2/core/vehicle-receptions";
import {
  angle,
  photo,
} from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import "../../receptionsGarage.locale";
import type { ReceptionPhotosController } from "./ReceptionPhotos.hook";
import { ReceptionPhotosTab } from "./ReceptionPhotosTab";

const noop = () => undefined;
const photos = {
  stage: ReceptionStage.RECEPTION,
  setStage: noop,
  photos: [photo()],
  editable: true,
  srcs: {},
  itemNames: {},
  uploadingAngle: null,
  upload: async () => undefined,
  uploadForItem: async () => undefined,
  preview: null,
  setPreview: noop,
  deleteTarget: null,
  setDeleteTarget: noop,
  confirmDelete: async () => undefined,
  deleting: false,
} as unknown as ReceptionPhotosController;

const meta: Meta<typeof ReceptionPhotosTab> = {
  title: "Modules/VehicleReceptionsGarage/ReceptionPhotosTab",
  component: ReceptionPhotosTab,
  args: {
    photos,
    angles: [angle(), angle({ id: "a2", code: "DASHBOARD", name: "Taplo" })],
    status: ReceptionStatus.DRAFT,
  },
};
export default meta;
type Story = StoryObj<typeof ReceptionPhotosTab>;

export const Draft: Story = {};
export const ReceivedGrid: Story = {
  args: { status: ReceptionStatus.RECEIVED, layout: "grid" },
};
