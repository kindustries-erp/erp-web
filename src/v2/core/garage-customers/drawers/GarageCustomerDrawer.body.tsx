import { DrawerSection, V2Stack } from "@/v2/shared/components";
import { GarageCustomerCasesTable } from "../components/organisms/garage-customer-cases";
import { GarageCustomerDebtPanel } from "../components/organisms/garage-customer-debt";
import {
  GarageCustomerFormSection,
  GarageCustomerInfoView,
} from "../components/organisms/garage-customer-form";
import { GarageCustomerReceptionsTable } from "../components/organisms/garage-customer-receptions";
import { GarageCustomerVehiclesPanel } from "../components/organisms/garage-customer-vehicles";
import type { GarageCustomerDrawerState } from "./GarageCustomerDrawer.hook";
import {
  GarageCustomerDrawerTab,
  type GarageCustomerDrawerProps,
} from "./GarageCustomerDrawer.type";

export interface GarageCustomerDrawerBodyProps {
  state: GarageCustomerDrawerState;
  props: GarageCustomerDrawerProps;
  activeTab: string;
}

/** Nội dung theo tab của drawer khách garage. */
export function GarageCustomerDrawerBody({
  state,
  props,
  activeTab,
}: GarageCustomerDrawerBodyProps) {
  const { t } = state;
  const id = props.recordId;
  const keys = props.config.keys;

  if (!id || activeTab === GarageCustomerDrawerTab.INFO) {
    return state.viewing && state.record ? (
      <GarageCustomerInfoView record={state.record} />
    ) : (
      <GarageCustomerFormSection
        form={state.form}
        errors={state.errors}
        setField={state.setField}
      />
    );
  }
  if (activeTab === GarageCustomerDrawerTab.VEHICLES) {
    return (
      <GarageCustomerVehiclesPanel
        vehicles={state.vehicles.items}
        loading={state.vehicles.loading}
        failed={state.vehicles.failed}
      />
    );
  }
  if (activeTab === GarageCustomerDrawerTab.HISTORY) {
    return (
      <V2Stack gap="md">
        <DrawerSection
          title={t(
            "v2.garageCustomersPage.history.receptions",
            "Phiếu tiếp nhận",
          )}
        >
          <GarageCustomerReceptionsTable customerId={id} keys={keys} />
        </DrawerSection>
        <DrawerSection
          title={t("v2.garageCustomersPage.history.cases", "Phiếu dịch vụ")}
        >
          <GarageCustomerCasesTable
            customerId={id}
            keys={keys}
            onOpenCase={props.onOpenCase}
          />
        </DrawerSection>
      </V2Stack>
    );
  }
  return <GarageCustomerDebtPanel customerId={id} keys={keys} />;
}
