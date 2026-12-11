import type { Meta, StoryObj } from "@storybook/react";
import * as React from "react";
import type { ReceptionFormValue } from "@/v2/core/vehicle-receptions";
import { receptionDetail } from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../receptionsGarage.locale";
import type { ReceptionDrawerController } from "./ReceptionDrawer.hook";
import { toReceptionForm } from "./ReceptionDrawer.helper";
import { ReceptionInfoFields } from "./ReceptionInfoFields";

/** Controller giả: form sửa được tại chỗ, không gọi API. */
const Demo = ({ formMode }: { formMode: boolean }) => {
  const { t } = useV2Translation();
  const detail = receptionDetail();
  const [form, setForm] = React.useState(toReceptionForm(detail));
  const ctl = {
    t,
    detail,
    form,
    formMode,
    patch: (p: Partial<ReceptionFormValue>) => setForm((f) => ({ ...f, ...p })),
  } as unknown as ReceptionDrawerController;
  return <ReceptionInfoFields ctl={ctl} />;
};

const meta: Meta<typeof Demo> = {
  title: "Modules/VehicleReceptionsGarage/ReceptionInfoFields",
  component: Demo,
};
export default meta;
type Story = StoryObj<typeof Demo>;

export const Edit: Story = { args: { formMode: true } };
export const View: Story = { args: { formMode: false } };
