import type { Meta, StoryObj } from "@storybook/react";
import { ReceptionStage, toChecklistDraft } from "@/v2/core/vehicle-receptions";
import { checkSections } from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import "../../receptionsGarage.locale";
import type { ReceptionChecksController } from "./ReceptionChecks.hook";
import { ReceptionChecksTab } from "./ReceptionChecksTab";
import type { ReceptionPhotosController } from "./ReceptionPhotos.hook";

const checks = (dirty: boolean) =>
  ({
    stage: ReceptionStage.RECEPTION,
    sections: checkSections(),
    draft: toChecklistDraft(checkSections()),
    setDraft: () => undefined,
    editable: true,
    dirty,
  }) as unknown as ReceptionChecksController;

const meta: Meta<typeof ReceptionChecksTab> = {
  title: "Modules/VehicleReceptionsGarage/ReceptionChecksTab",
  component: ReceptionChecksTab,
  args: {
    checks: checks(false),
    photos: {
      uploadForItem: async () => undefined,
    } as unknown as ReceptionPhotosController,
  },
};
export default meta;
type Story = StoryObj<typeof ReceptionChecksTab>;

export const Saved: Story = {};
export const Unsaved: Story = { args: { checks: checks(true) } };
export const TwoColumns: Story = { args: { columns: 2 } };
