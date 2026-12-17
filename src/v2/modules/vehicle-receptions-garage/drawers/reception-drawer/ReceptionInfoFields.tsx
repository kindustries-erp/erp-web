import * as React from "react";
import { CustomerPhoneField } from "@/v2/core/garage-customers";
import {
  FuelLevelPicker,
  VehicleBodyType,
  canChangeBodyType,
} from "@/v2/core/vehicle-receptions";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { V2FormField } from "@/v2/shared/components/molecules/v2-form-field";
import type { ReceptionDrawerController } from "./ReceptionDrawer.hook";
import {
  ReceptionGeneralSection,
  ReceptionInfoView,
} from "./ReceptionInfoView";

const GRID = "grid grid-cols-1 gap-x-3 gap-y-2 sm:grid-cols-2 lg:grid-cols-3";

/** Thông tin phiếu: xem thì dùng `ReceptionInfoView`, sửa thì form nhập. */
export const ReceptionInfoFields: React.FC<{
  ctl: ReceptionDrawerController;
}> = ({ ctl }) => {
  const { t, form, patch, detail } = ctl;
  const f = (key: string) => t(`v2.vehicleReceptions.fields.${key}`);
  const s = (key: string) => t(`v2.receptionsGarage.drawer.${key}`);
  const bodyLocked = !!detail && !canChangeBodyType(detail.status);
  if (!ctl.formMode && detail)
    return <ReceptionInfoView detail={detail} form={form} />;

  return (
    <div className="flex flex-col gap-3" data-testid="reception-info">
      {detail && <ReceptionGeneralSection detail={detail} />}
      <DrawerSection title={s("sectionVehicleCustomer")} bodyClassName={GRID}>
        <CustomerPhoneField
          label={f("customerPhone")}
          required
          showError={ctl.attempted}
          phoneLocal={form.customerPhone}
          customerId={form.customerId}
          customerCode={form.customerCode}
          onPhoneChange={ctl.changePhone}
          onCustomerResolved={ctl.resolveCustomer}
        />
        <V2FormField
          label={f("customerName")}
          required
          value={form.customerName}
          onChange={(v: string) => patch({ customerName: v })}
        />
        <V2FormField
          label={f("licensePlate")}
          required
          uppercase
          value={form.licensePlate}
          onChange={(v: string) => patch({ licensePlate: v })}
        />
        <V2FormField
          type="select"
          label={f("bodyType")}
          required
          disabled={bodyLocked}
          helperText={bodyLocked ? s("bodyTypeLocked") : undefined}
          value={form.bodyType}
          options={Object.values(VehicleBodyType).map((v) => ({
            value: v,
            label: t(`v2.vehicleReceptions.bodyType.${v}`),
          }))}
          onChange={(v: VehicleBodyType) => patch({ bodyType: v })}
        />
        <V2FormField
          label={f("vehicleBrandName")}
          value={form.vehicleBrandName}
          onChange={(v: string) => patch({ vehicleBrandName: v })}
        />
        <V2FormField
          label={f("vehicleModelName")}
          value={form.vehicleModelName}
          onChange={(v: string) => patch({ vehicleModelName: v })}
        />
        <V2FormField
          type="number"
          label={f("odometerKm")}
          min={0}
          value={form.odometerKm}
          onChange={(v: number | null) => patch({ odometerKm: v })}
        />
        <V2FormField
          type="custom"
          className="sm:col-span-2 lg:col-span-1"
          label={f("fuelLevel")}
          value={form.fuelLevel}
          renderEdit={() => (
            <FuelLevelPicker
              label={f("fuelLevel")}
              value={form.fuelLevel}
              onChange={(v) => patch({ fuelLevel: v })}
            />
          )}
        />
      </DrawerSection>
      <DrawerSection
        title={s("sectionRequest")}
        bodyClassName="grid grid-cols-1 gap-x-3 gap-y-2 lg:grid-cols-2"
      >
        <V2FormField
          type="textarea"
          label={f("customerRequest")}
          value={form.customerRequest}
          onChange={(v: string) => patch({ customerRequest: v })}
        />
        <V2FormField
          type="textarea"
          label={f("advisorNotes")}
          value={form.advisorNotes}
          onChange={(v: string) => patch({ advisorNotes: v })}
        />
        <V2FormField
          className="lg:col-span-2"
          type="switch"
          label={f("testDriveConsent")}
          switchLabels={{
            on: t("v2.vehicleReceptions.yes"),
            off: t("v2.vehicleReceptions.no"),
          }}
          value={form.testDriveConsent}
          onChange={(v: boolean) => patch({ testDriveConsent: v })}
        />
      </DrawerSection>
    </div>
  );
};
ReceptionInfoFields.displayName = "ReceptionInfoFields";
